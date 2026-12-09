import Icon from "../icons";
import { useApp } from "../store/AppContext";

export default function TopBar() {
  const { user, signOut } = useApp();
  return (
<div className="hidden lg:block text-sm border-b border-gray-100">
  <div className="container mx-auto px-4">
    <div className="flex justify-between items-center h-10">
      <div className="flex items-center gap-6 text-gray-500">
        <span className="flex items-center gap-2">
          <Icon name="fas:truck" className="text-primary-600 text-xs" />
          <span>Free Shipping on Orders 500 EGP</span>
        </span>
        <span className="flex items-center gap-2">
          <Icon name="fas:gift" className="text-primary-600 text-xs" />
          <span>New Arrivals Daily</span>
        </span>
      </div>
      <div className="flex items-center gap-6">
        <div className="flex items-center gap-4 text-gray-500">
          <a href="tel:+18001234567" className="flex items-center gap-1.5 hover:text-primary-600 transition-colors">
            <Icon name="fas:phone" className="text-xs" />
            <span>+1 (800) 123-4567</span>
          </a>
          <a href="mailto:support@freshcart.com" className="flex items-center gap-1.5 hover:text-primary-600 transition-colors">
            <Icon name="far:envelope" className="text-xs" />
            <span>support@freshcart.com</span>
          </a>
        </div>
        <span className="w-px h-4 bg-gray-200"></span>
        <div className="flex items-center gap-4">
          {user ? (
            <>
              <a className="flex items-center gap-1.5 text-gray-600 hover:text-primary-600 transition-colors" href="/profile">
                <Icon name="far:user" className="text-xs" />
                <span>{user?.name}</span>
              </a>
              <button onClick={() => signOut()} className="flex items-center gap-1.5 text-gray-600 hover:text-red-500 transition-colors">
                <Icon name="fas:right-from-bracket" className="text-xs" />
                <span>Sign Out</span>
              </button>
            </>
          ) : (
            <>
              <a className="flex items-center gap-1.5 text-gray-600 hover:text-primary-600 transition-colors" href="/login">
                <Icon name="far:user" className="text-xs" />
                <span>Sign In</span>
              </a>
              <a className="flex items-center gap-1.5 text-gray-600 hover:text-primary-600 transition-colors" href="/register">
                <Icon name="fas:user-plus" className="text-xs" />
                <span>Sign Up</span>
              </a>
            </>
          )}
        </div>
      </div>
    </div>
  </div>
</div>
  );
}
