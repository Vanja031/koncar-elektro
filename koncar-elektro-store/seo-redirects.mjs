/**
 * Permanent redirects for old URLs (from the pre-launch WP site / sitemap
 * baseline) whose category or brand no longer exists in WooCommerce. Each
 * target is the closest live listing. Only URLs with search traffic or that
 * are still in the sitemap are listed; everything else unknown is a 404.
 *
 * SEO plan change T-01 (seo-plan-2026/CHANGELOG-SEO.csv). Add new entries
 * there too so their effect can be measured.
 */
export const seoRedirects = [
  // Categories (GSC clicks 12 mo. in comments)
  ['/product-category/elektricni-alat/cepac-za-drva-elektricni-alat', '/product-category/elektricni-alat/cepac-za-drva'], // 256
  ['/product-category/kosacice-i-trimeri', '/product-category/kosacice-i-trimeri-dobra'], // 65
  ['/product-category/poljoprivredni-alati-i-oprema/trimeri', '/product-category/kosacice-i-trimeri-dobra'], // 55
  ['/product-category/rucni-alat-i-pribor/dizalice-rucni-alat-i-pribor', '/product-category/elektricni-alat/dizalice'], // 17
  ['/product-category/pribor/glodala-za-drvo', '/product-category/pribor-i-potrosni-materijal/glodala'],
  ['/product-category/poljo', '/product-category/poljoprivredni-alati-i-oprema'],
  ['/product-category/pumpe-za-vodu/pumpa-za-busilice-pumpe-za-vodu', '/product-category/pumpa-za-busilice'],
  ['/product-category/aparati-za-varenje/combo-aparati', '/product-category/aparati-za-varenje'],
  // Brands renamed in the attribute snapshot
  ['/proizvodjac/bosch-professional', '/proizvodjac/bosch'], // 27
  ['/proizvodjac/ford', '/proizvodjac/ford-tools'], // 9
  ['/proizvodjac/neo', '/proizvodjac/neo-tools'], // 9
].flatMap(([from, to]) => [
  { source: `${from}/`, destination: `${to}/`, permanent: true },
  // Old paginated archives of the same listing land on its first page.
  { source: `${from}/page/:n(\\d+)/`, destination: `${to}/`, permanent: true },
]);
