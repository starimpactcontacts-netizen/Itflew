import type { Metadata } from "next";
import WishlistView from "./WishlistView";

export const metadata: Metadata = { title: "Wishlist", robots: { index: false }, alternates: { canonical: "/wishlist" } };

export default function Wishlist() {
  return <WishlistView />;
}
