import { PRO2 } from "@/lib/products";
import { SHIP_COUNTRIES } from "@/lib/countries";

export default function Pro2Story({ rating = {} }: { rating?: Record<string, unknown> }) {
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Product",
      name: PRO2.name,
      description: PRO2.blurb,
      sku: PRO2.slug,
      category: "Magic tricks",
      brand: { "@type": "Brand", name: "It Flew!" },
      image: ["https://itflew.com/product/fly-thread-pro-2.webp"],
      ...rating,
      offers: {
        "@type": "Offer",
        price: PRO2.price.toFixed(2),
        priceCurrency: "USD",
        availability: PRO2.soldOut ? (PRO2.comingSoon ? "https://schema.org/PreOrder" : "https://schema.org/OutOfStock") : "https://schema.org/InStock",
        itemCondition: "https://schema.org/NewCondition",
        url: "https://itflew.com/products/fly-thread-pro-2",
        seller: { "@id": "https://itflew.com/#organization" },
        shippingDetails: {
          "@type": "OfferShippingDetails",
          shippingRate: { "@type": "MonetaryAmount", value: "7.00", currency: "USD" },
          shippingDestination: { "@type": "DefinedRegion", addressCountry: [...SHIP_COUNTRIES] },
        },
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "It Flew!", item: "https://itflew.com" },
        { "@type": "ListItem", position: 2, name: "Fly Thread Pro 2", item: "https://itflew.com/products/fly-thread-pro-2" },
      ],
    },
  ];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </>
  );
}
