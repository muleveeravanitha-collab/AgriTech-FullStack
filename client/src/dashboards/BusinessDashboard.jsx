import BuyerWorkspace from './shared/BuyerWorkspace';
import { useAuth } from '../hooks/useAuth';

const BUSINESS_CONFIGS = {
  agricultural_shop: {
    title: 'Agricultural Shop Dashboard',
    subtitle: 'Source farm-direct grains, vegetables, and wholesale inventory for your retail outlet',
    badge: 'Agricultural Shop Partner',
    welcomeHeading: 'Wholesale Procurement & Retail Restocking',
    welcomeDesc: 'Order directly from regional farmers at transparent per-kg rates and bulk deals.',
    recommendedHeading: 'Recommended Retail Stock (Grains & Vegetables)',
    exploreLabel: 'Wholesale Catalog',
    defaultCategory: 'Grains',
    preferredCategories: ['Grains', 'Vegetables', 'Fresh Vegetables', 'Other Agricultural Produce'],
    showDealsTab: true,
  },
  juice_business: {
    title: 'Juice Business Dashboard',
    subtitle: 'Procure Grade-A orchard fruits and crisp greens directly from farms',
    badge: 'Juice & Beverage Business',
    welcomeHeading: 'Cold-Pressed Fruit & Greens Sourcing',
    welcomeDesc: 'Lock in weekly bulk fruit crates and daily harvest deals directly from growers.',
    recommendedHeading: 'Best Fruits & Greens for Juicing',
    exploreLabel: 'Fruit & Veg Sourcing',
    defaultCategory: 'Fruits',
    preferredCategories: ['Fruits', 'Vegetables', 'Fresh Vegetables'],
    showDealsTab: true,
  },
  goshala: {
    title: 'Goshala Procurement Dashboard',
    subtitle: 'Source natural green fodder, millet bran, grains, and farm produce for cow care',
    badge: 'Goshala Sanctuary Partner',
    welcomeHeading: 'Fodder, Grains & Sanctuary Supply Hub',
    welcomeDesc: 'Connect reliably with farmers supplying chemical-free fodder, grains, and dairy.',
    recommendedHeading: 'Fodder, Grains & Dairy Supply',
    exploreLabel: 'Fodder & Produce',
    defaultCategory: 'Other Agricultural Produce',
    preferredCategories: ['Other Agricultural Produce', 'Grains', 'Dairy Products', 'Pulses', 'Seeds'],
    showDealsTab: true,
  },
};

export default function BusinessDashboard() {
  const { user } = useAuth();
  const config = BUSINESS_CONFIGS[user?.role] || BUSINESS_CONFIGS.agricultural_shop;
  return <BuyerWorkspace config={config} />;
}
