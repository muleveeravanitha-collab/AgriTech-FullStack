import BuyerWorkspace from './shared/BuyerWorkspace';

const CUSTOMER_CONFIG = {
  title: 'Customer Dashboard',
  subtitle: 'Discover farm-fresh produce, manage your cart, track deliveries, and get support',
  badge: 'Direct Consumer Account',
  welcomeHeading: 'Fresh from Local Farms to Your Table',
  welcomeDesc: 'Explore seasonal vegetables, orchard fruits, grains, and dairy with full order tracking.',
  recommendedHeading: 'Fresh Picks for You',
  exploreLabel: 'Explore Products',
  defaultCategory: 'All',
  preferredCategories: [],
  showDealsTab: true,
};

export default function CustomerDashboard() {
  return <BuyerWorkspace config={CUSTOMER_CONFIG} />;
}
