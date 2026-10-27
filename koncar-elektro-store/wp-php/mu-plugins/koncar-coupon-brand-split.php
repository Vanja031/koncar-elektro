<?php
/**
 * Plugin Name: Končar kupon koncar10
 * Description: Kod koncar10 daje 10% na INGCO i SUPER INGCO, a 5% na ostale proizvode. Beleži i potrošnju kupona za headless porudžbine.
 *
 * Must-use plugin. Upload to the CMS document root:
 *   wp-content/mu-plugins/koncar-coupon-brand-split.php
 *
 * In WooCommerce → Kuponi create a coupon with code koncar10, type Percentage.
 * The amount on that screen is only a fallback. This file sets the real rate
 * per product when WooCommerce applies the coupon. Headless checkout also
 * writes the same rates onto the order, so both sides stay aligned.
 *
 * Headless orders do not send coupon_lines, so WooCommerce would never update
 * usage_count / used_by on its own. This plugin records usage when an order
 * with meta `_koncar_coupon_code` reaches processing / on-hold / completed.
 *
 * Delete this file to restore WooCommerce's single coupon percentage.
 */

if (!defined('ABSPATH')) {
    exit;
}

add_filter('woocommerce_coupon_get_discount_amount', 'koncar_coupon_brand_split_amount', 10, 5);
add_action('woocommerce_order_status_changed', 'koncar_coupon_maybe_record_usage', 20, 3);
add_action('init', 'koncar_coupon_backfill_usage_once', 30);

/**
 * @param float        $discount
 * @param float        $discounting_amount
 * @param mixed        $cart_item
 * @param bool         $single
 * @param WC_Coupon    $coupon
 * @return float
 */
function koncar_coupon_brand_split_amount($discount, $discounting_amount, $cart_item, $single, $coupon) {
    unset($single);
    if (!is_object($coupon) || !is_callable(array($coupon, 'get_code'))) {
        return $discount;
    }
    if (strtolower((string) $coupon->get_code()) !== 'koncar10') {
        return $discount;
    }

    $product = koncar_coupon_brand_split_product($cart_item);
    $rate = koncar_coupon_brand_split_is_ingco($product) ? 0.10 : 0.05;
    return (float) $discounting_amount * $rate;
}

/**
 * Cart discounts pass the cart line. Order discounts pass the order item.
 *
 * @param mixed $cart_item
 * @return object|null
 */
function koncar_coupon_brand_split_product($cart_item) {
    if (is_object($cart_item) && is_a($cart_item, 'WC_Product')) {
        return $cart_item;
    }
    if (is_array($cart_item) && isset($cart_item['data']) && is_object($cart_item['data']) && is_a($cart_item['data'], 'WC_Product')) {
        return $cart_item['data'];
    }
    if (is_object($cart_item) && is_callable(array($cart_item, 'get_product'))) {
        $product = $cart_item->get_product();
        if (is_object($product) && is_a($product, 'WC_Product')) {
            return $product;
        }
    }
    return null;
}

/**
 * @param object|null $product
 * @return bool
 */
function koncar_coupon_brand_split_is_ingco($product) {
    if (!is_object($product) || !is_callable(array($product, 'get_attribute'))) {
        return false;
    }
    $brand = (string) $product->get_attribute('pa_proizvodjac');
    if ($brand === '') {
        $brand = (string) $product->get_attribute('pa_brend');
    }
    if ($brand === '') {
        $brand = (string) $product->get_attribute('proizvodjac');
    }
    return stripos($brand, 'ingco') !== false;
}

/**
 * @param int    $order_id
 * @param string $from
 * @param string $to
 */
function koncar_coupon_maybe_record_usage($order_id, $from, $to) {
    unset($from);
    if (!koncar_coupon_status_counts_as_use($to)) {
        return;
    }
    $order = wc_get_order($order_id);
    if (!$order) {
        return;
    }
    koncar_coupon_record_usage_for_order($order);
}

/**
 * @param string $status
 * @return bool
 */
function koncar_coupon_status_counts_as_use($status) {
    $status = str_replace('wc-', '', (string) $status);
    return in_array($status, array('processing', 'on-hold', 'completed'), true);
}

/**
 * @param WC_Order $order
 */
function koncar_coupon_record_usage_for_order($order) {
    if (!is_object($order) || !is_callable(array($order, 'get_meta'))) {
        return;
    }
    if ($order->get_meta('_koncar_coupon_usage_recorded') === 'yes') {
        return;
    }

    $code = strtolower(trim((string) $order->get_meta('_koncar_coupon_code')));
    if ($code === '') {
        return;
    }

    $email = strtolower(trim((string) $order->get_billing_email()));
    if ($email === '' || !is_email($email)) {
        return;
    }

    $coupon = new WC_Coupon($code);
    if (!$coupon->get_id()) {
        return;
    }

    $already = false;
    foreach ((array) $coupon->get_used_by() as $used) {
        if (strtolower(trim((string) $used)) === $email) {
            $already = true;
            break;
        }
    }

    // Headless orders never send coupon_lines, so WC never increments usage.
    // increase_usage_count is the supported API for used_by / usage_count.
    if (!$already) {
        $coupon->increase_usage_count($email);
    }

    $order->update_meta_data('_koncar_coupon_usage_recorded', 'yes');
    $order->save();
}

/**
 * One-time backfill for headless orders that already used the code
 * before usage recording existed.
 */
function koncar_coupon_backfill_usage_once() {
    if (get_option('koncar_coupon_usage_backfill_v1') === 'done') {
        return;
    }
    if (!function_exists('wc_get_orders')) {
        return;
    }

    $orders = wc_get_orders(
        array(
            'limit'      => 200,
            'status'     => array('processing', 'on-hold', 'completed'),
            'meta_key'   => '_koncar_coupon_code',
            'meta_compare' => 'EXISTS',
            'return'     => 'objects',
        )
    );

    foreach ($orders as $order) {
        koncar_coupon_record_usage_for_order($order);
    }

    update_option('koncar_coupon_usage_backfill_v1', 'done', false);
}
