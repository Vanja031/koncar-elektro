import { Check, Star } from 'lucide-react';
import type { ProductDetail } from '@/data/productDetail';
import { ProductWarrantyExtension } from '@/components/product/ProductWarrantyExtension';
import { ManufacturerRow } from '@/components/brand/BrandMark';

type Props = {
  product: ProductDetail;
  onReviewsClick?: () => void;
};

/** Brend/logo + naslov — na mobilnom ide odmah posle slike, pre cene i dugmeta za korpu. */
export const ProductInfoHeader = ({
  product,
  duplicate = false,
}: {
  product: ProductDetail;
  /** Desktop copy of the header: same look, but the page keeps a single <h1> (SEO T-08). */
  duplicate?: boolean;
}) => (
  <div className="product-info">
    <ManufacturerRow brand={product.brand} className="product-info-brand" size="md" />
    {duplicate ? (
      <div className="product-info-title" role="heading" aria-level={1}>
        {product.name}
      </div>
    ) : (
      <h1 className="product-info-title">{product.name}</h1>
    )}
  </div>
);

/** Ocena, kratak opis, šifra, isticanja i garancija — na mobilnom idu posle cene/korpe. */
export const ProductInfoDetails = ({ product, onReviewsClick }: Props) => {
  const highlights = product.features.slice(0, 5);

  return (
    <div className="product-info">
      <button
        type="button"
        onClick={onReviewsClick}
        className="product-info-rating"
        aria-label={
          product.reviews > 0
            ? `${product.rating} od 5, ${product.reviews} recenzija`
            : 'Još nema recenzija'
        }
      >
        <div className="flex items-center gap-0.5">
          {Array.from({ length: 5 }).map((_, i) => (
            <Star
              key={i}
              className={`w-4 h-4 ${product.reviews > 0 && i < product.rating ? 'fill-accent text-accent' : 'fill-muted text-muted'}`}
            />
          ))}
        </div>
        <span>
          {product.reviews > 0 ? (
            <>
              {product.rating}.0 <span className="text-muted-foreground">({product.reviews} recenzija)</span>
            </>
          ) : (
            <span className="text-muted-foreground">Nema recenzija</span>
          )}
        </span>
      </button>

      <p className="product-info-subtitle">{product.subtitle || product.category}</p>

      <p className="product-info-sku">
        Šifra proizvoda: <strong>{product.sku}</strong>
      </p>

      <ul className="product-info-highlights">
        {highlights.map((item) => (
          <li key={item}>
            <Check className="w-4 h-4 text-emerald-600 shrink-0" strokeWidth={3} />
            <span>{item}</span>
          </li>
        ))}
      </ul>

      <ProductWarrantyExtension brand={product.brand} />
    </div>
  );
};
