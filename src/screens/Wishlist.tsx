import { useApp } from "../store/AppContext";
import EmptyState from "../components/EmptyState";
import Icon from "../icons";

export default function Wishlist() {
  const { wishlist, cart, toggleWishlist, addToCart, token } = useApp();
  const inCartIds = new Set((cart?.items ?? []).map((item) => item.product._id));

  const header = (
    <div className="bg-white border-b border-gray-100">
      <div className="container mx-auto px-4 py-8">
        <nav className="flex items-center gap-2 text-sm text-gray-500 mb-4">
          <a className="hover:text-primary-600 transition-colors" href="/">Home</a>
          <span>/</span>
          <span className="text-gray-900 font-medium">Wishlist</span>
        </nav>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-red-50 flex items-center justify-center">
              <Icon name="fas:heart" className="text-red-500" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">My Wishlist</h1>
              <p className="text-gray-500 text-sm">
                {wishlist.length} item{wishlist.length === 1 ? "" : "s"} saved
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  if (wishlist.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50/50">
        {header}
        <EmptyState
          icon="far:heart"
          title="Your wishlist is empty"
          text="Browse products and save your favorites here. Sign in to sync your wishlist across devices."
          primary={{ label: "Browse Products", href: "/products", icon: "fas:heart" }}
          secondary={token ? null : { label: "Sign In", href: "/login" }}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50/50">
      {header}
      <div className="container mx-auto px-4 py-8">
        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
          <div className="hidden md:grid grid-cols-12 gap-4 px-6 py-4 bg-gray-50 border-b border-gray-100 text-sm font-medium text-gray-500">
            <div className="col-span-6">Product</div>
            <div className="col-span-2 text-center">Price</div>
            <div className="col-span-2 text-center">Status</div>
            <div className="col-span-2 text-center">Actions</div>
          </div>
          <div className="divide-y divide-gray-100">
            {wishlist.map((p) => {
              const inCart = inCartIds.has(p._id);
              const price = p.priceAfterDiscount && p.priceAfterDiscount < p.price ? p.priceAfterDiscount : p.price;
              return (
                <div key={p._id} className="grid grid-cols-1 md:grid-cols-12 gap-4 p-4 md:px-6 md:py-5 items-center hover:bg-gray-50/50 transition-colors">
                  <div className="md:col-span-6 flex items-center gap-4">
                    <a className="w-20 h-20 rounded-xl bg-gray-50 border border-gray-100 overflow-hidden shrink-0" href={"/products/" + p._id}>
                      <img className="w-full h-full object-contain p-2" src={p.imageCover} alt={p.title} />
                    </a>
                    <div className="min-w-0">
                      <a className="font-medium text-gray-900 hover:text-primary-600 transition-colors line-clamp-2" href={"/products/" + p._id}>{p.title}</a>
                      <p className="text-sm text-gray-400 mt-1">{p.category?.name}</p>
                    </div>
                  </div>
                  <div className="md:col-span-2 flex md:justify-center items-center gap-2">
                    <span className="md:hidden text-sm text-gray-500">Price:</span>
                    <div className="text-right md:text-center">
                      <div className="font-semibold text-gray-900">{price} EGP</div>
                    </div>
                  </div>
                  <div className="md:col-span-2 flex md:justify-center">
                    <span className="md:hidden text-sm text-gray-500 mr-2">Status:</span>
                    {inCart ? (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-primary-50 text-primary-700">
                        <Icon name="fas:cart-shopping" className="text-[10px]" />
                        In Cart
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-green-50 text-green-700">
                        <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
                        In Stock
                      </span>
                    )}
                  </div>
                  <div className="md:col-span-2 flex items-center gap-2 md:justify-center">
                    {inCart ? (
                      <a className="flex-1 md:flex-none inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium bg-gray-100 text-gray-700 hover:bg-gray-200 transition-all" href="/cart">
                        <Icon name="fas:check" className="text-xs" />
                        <span className="md:hidden lg:inline">View Cart</span>
                      </a>
                    ) : (
                      <button type="button" onClick={() => addToCart(p._id, 1)} className="flex-1 md:flex-none inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all bg-primary-600 text-white hover:bg-primary-700">
                        <Icon name="fas:cart-shopping" className="text-xs" />
                        <span className="md:hidden lg:inline">Add to Cart</span>
                      </button>
                    )}
                    <button type="button" onClick={() => toggleWishlist(p._id)} aria-label="Remove from wishlist" className="w-10 h-10 rounded-lg border border-gray-200 flex items-center justify-center text-gray-400 hover:text-red-500 hover:border-red-200 hover:bg-red-50 transition-all disabled:opacity-50">
                      <Icon name="fas:trash-can" className="text-sm" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        <div className="mt-8 flex items-center justify-between">
          <a className="text-gray-500 hover:text-primary-600 text-sm font-medium transition-colors" href="/products">← Continue Shopping</a>
        </div>
      </div>
    </div>
  );
}
