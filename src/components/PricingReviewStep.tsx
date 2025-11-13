import React, { useEffect, useState, Fragment } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { ArrowRight, ChevronDown, ChevronRight, FileText, Download } from 'lucide-react';
interface CostItem {
  id: string;
  locale: string;
  difficulty: string;
  promptGenMin: number;
  reviewMin: number;
  rejectionRate: number;
  hourlyRate: number;
  taskVolume: number;
  quotePrice?: number;
}
interface PlatformFeeItem {
  id: string;
  feeType: string;
  unit: string;
  quantity: number;
  ratePerUnit: number;
  durationMonths: number;
  suggestedPrice?: number;
  quotePrice?: number;
}
interface ResourceSection {
  id: string;
  name: string;
  type: 'resource' | 'platform-fee' | 'recurring-saas-fee';
  items: CostItem[] | PlatformFeeItem[];
  expanded: boolean;
}
const milestones = [{
  id: 'process-setup',
  name: 'Process Setup'
}, {
  id: 'automation-buildout',
  name: 'Automation Buildout'
}, {
  id: 'full-deployment',
  name: 'Full Deployment'
}];
export function PricingReviewStep() {
  const navigate = useNavigate();
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const [costData, setCostData] = useState<Record<string, ResourceSection[]>>({});
  // Add missing state for expanded milestones
  const [expandedMilestones, setExpandedMilestones] = useState<Record<string, boolean>>({});
  // State for expanded Product Services breakdowns
  const [expandedProductServices, setExpandedProductServices] = useState<Record<string, boolean>>({});
  // Pricing calculator state
  const [subscriptionStart, setSubscriptionStart] = useState('10/30/2025');
  const [duration, setDuration] = useState('12');
  const [billingFrequency, setBillingFrequency] = useState('annual-upfront');
  const [paymentTerms, setPaymentTerms] = useState('net-30');
  // Add state for discounts
  const [discounts, setDiscounts] = useState<Record<string, number>>({});
  useEffect(() => {
    const savedData = localStorage.getItem('volumeAndPricingData');
    if (savedData) {
      const parsed = JSON.parse(savedData);
      setCostData(parsed);
      // Initialize all milestones as expanded
      const expanded: Record<string, boolean> = {};
      const expandedPS: Record<string, boolean> = {};
      Object.keys(parsed).forEach(key => {
        expanded[key] = true;
        expandedPS[key] = true; // Default Product Services to expanded
      });
      setExpandedMilestones(expanded);
      setExpandedProductServices(expandedPS);
    }
  }, []);
  const toggleMilestone = (milestoneId: string) => {
    setExpandedMilestones(prev => ({
      ...prev,
      [milestoneId]: !prev[milestoneId]
    }));
  };
  // Helper to get FDE hours for a milestone
  const getFDEHours = (milestoneId: string) => {
    const section = costData[milestoneId]?.find(s => s.id === 'forward-deployed');
    if (!section || !section.items || section.items.length === 0) return 0;
    const fdeItem = (section.items as CostItem[])[0];
    return fdeItem?.taskVolume || 0;
  };
  const getRecurringSaaSFeeQuantity = (milestoneId: string) => {
    const section = costData[milestoneId]?.find(s => s.id === 'recurring-saas-fee');
    if (!section || !section.items || section.items.length === 0) return 0;
    // Sum all quantities for all Recurring SaaS Fee items in this milestone
    return (section.items as PlatformFeeItem[]).reduce((sum, item) => sum + (item.quantity || 0), 0);
  };
  // Toggle Product Services expansion
  const toggleProductServices = (milestoneId: string) => {
    setExpandedProductServices(prev => ({
      ...prev,
      [milestoneId]: !prev[milestoneId]
    }));
  };
  const calculateCostPerTask = (item: CostItem) => {
    const totalMinutes = item.promptGenMin + item.reviewMin;
    const hourlyFraction = totalMinutes / 60;
    const baseCost = item.hourlyRate * hourlyFraction;
    const costWithRejection = baseCost * (1 + item.rejectionRate / 100);
    return costWithRejection;
  };
  const calculateTotal = (item: CostItem) => {
    return calculateCostPerTask(item) * item.taskVolume;
  };
  const calculatePlatformFeeTotal = (item: PlatformFeeItem) => {
    // Use quotePrice if available, otherwise fall back to suggestedPrice or ratePerUnit
    const suggestedRate = item.suggestedPrice ?? item.ratePerUnit;
    const quoteRate = item.quotePrice ?? suggestedRate;
    // Platform fee total = quote rate * quantity (duration not used)
    return quoteRate * item.quantity;
  };
  const calculateSectionTotal = (milestoneId: string, sectionId: string) => {
    const section = costData[milestoneId]?.find(s => s.id === sectionId);
    if (!section) return 0;
    if (section.type === 'platform-fee' || section.type === 'recurring-saas-fee') {
      return (section.items as PlatformFeeItem[]).reduce((sum, item) => sum + calculatePlatformFeeTotal(item), 0);
    } else {
      return (section.items as CostItem[]).reduce((sum, item) => sum + calculateTotal(item), 0);
    }
  };
  const calculateMilestoneTotal = (milestoneId: string) => {
    const sections = costData[milestoneId] || [];
    return sections.reduce((sum, section) => {
      return sum + calculateSectionTotal(milestoneId, section.id);
    }, 0);
  };
  const calculateGrandTotal = () => {
    return Object.keys(costData).reduce((sum, milestoneId) => {
      return sum + calculateMilestoneTotal(milestoneId);
    }, 0);
  };
  const milestonesWithData = milestones.filter(m => costData[m.id]);
  // Add helper function to calculate section revenue (matching VolumeAndPricingStep logic)
  const calculateSectionRevenue = (milestoneId: string, sectionId: string) => {
    const section = costData[milestoneId]?.find(s => s.id === sectionId);
    if (!section) return 0;
    if (section.type === 'platform-fee') {
      return (section.items as PlatformFeeItem[]).reduce((sum, item) => {
        const suggestedRate = item.suggestedPrice ?? item.ratePerUnit;
        const quoteRate = item.quotePrice ?? suggestedRate;
        // Platform fee revenue = quote rate * quantity (duration not used - fixed project cost)
        const estRevenue = quoteRate * item.quantity;
        return sum + estRevenue;
      }, 0);
    } else if (section.type === 'recurring-saas-fee') {
      // Recurring SaaS Fee: quantity represents the number of months the service is used
      // Revenue = monthly rate * quantity (e.g., $10,000/month * 3 months = $30,000)
      // Do NOT multiply by contract duration - quantity already represents months used
      return (section.items as PlatformFeeItem[]).reduce((sum, item) => {
        const suggestedRatePerMonth = item.suggestedPrice ?? item.ratePerUnit ?? 10000;
        const quoteRatePerMonth = item.quotePrice ?? suggestedRatePerMonth;
        const quantity = item.quantity || 1;
        // Revenue = monthly rate * quantity (months used)
        const estRevenue = quoteRatePerMonth * quantity;
        return sum + estRevenue;
      }, 0);
    } else if (sectionId === 'forward-deployed') {
      // For FDE, calculate revenue based on quote rate (hourly) * hours
      const fdeItems = section.items as CostItem[];
      if (fdeItems.length === 0) return 0;
      const totalHours = fdeItems.length > 0 ? fdeItems[0]?.taskVolume || 0 : 0;
      if (totalHours === 0) return 0;
      
      // quotePrice is stored as hourly rate in VolumeAndPricingStep
      // When clicking suggested price ($400 total), it sets quotePrice to 400/quantity (hourly rate)
      // When clicking unit cost or manually entering, quotePrice is stored as hourly rate
      // So we need to multiply quotePrice (hourly rate) by totalHours to get total revenue
      const quoteHourlyRate = fdeItems[0]?.quotePrice;
      
      // If quotePrice is not set, calculate suggested hourly rate from original hourlyRate
      // Otherwise, use the stored quotePrice as hourly rate
      let hourlyRate = 400; // Default suggested hourly rate
      if (quoteHourlyRate && quoteHourlyRate > 0) {
        // quotePrice is the hourly rate, multiply by hours
        hourlyRate = quoteHourlyRate;
      } else {
        // Fallback: calculate from original hourlyRate if available
        const avgHourlyRate = fdeItems.reduce((sum, item) => sum + (item.hourlyRate || 0), 0) / fdeItems.length;
        const originalHourlyRate = fdeItems[0]?.hourlyRate || avgHourlyRate || 0;
        hourlyRate = originalHourlyRate > 0 ? originalHourlyRate * 1.4 : 400;
      }
      
      // Multiply hourly rate by total hours to get total revenue
      const estRevenue = hourlyRate * totalHours;
      return estRevenue;
    } else {
      // For other resource sections, calculate based on quote price * task volume
      return (section.items as CostItem[]).reduce((sum, item) => {
        const costPerTask = calculateCostPerTask(item);
        const suggestedRate = costPerTask * 1.4;
        const quoteRate = item.quotePrice ?? suggestedRate;
        const estRevenue = quoteRate * item.taskVolume;
        return sum + estRevenue;
      }, 0);
    }
  };
  // Function to get approval level based on discount percentage
  const getApprovalLevel = (discountPercent: number) => {
    if (discountPercent === 0) {
      return {
        level: 'None',
        color: 'bg-green-100 text-green-700'
      };
    } else if (discountPercent >= 30) {
      return {
        level: 'CEO',
        color: 'bg-red-100 text-red-700'
      };
    } else if (discountPercent >= 15) {
      return {
        level: 'VP of Sales',
        color: 'bg-amber-100 text-amber-700'
      };
    } else {
      return {
        level: 'Manager',
        color: 'bg-yellow-100 text-yellow-700'
      };
    }
  };
  // Function to update discount for a milestone
  const updateDiscount = (milestoneId: string, discount: number) => {
    setDiscounts(prev => ({
      ...prev,
      [milestoneId]: discount
    }));
  };
  // Function to calculate quote price based on discount
  const calculateQuotePrice = (suggestedPrice: number, discountPercent: number) => {
    return suggestedPrice * (1 - discountPercent / 100);
  };
  // Function to calculate gross margin
  const calculateGrossMargin = (cost: number, quotePrice: number) => {
    if (quotePrice === 0) return 0;
    return (quotePrice - cost) / quotePrice * 100;
  };
  // Function to calculate grand revenue (ACV - Annual Contract Value)
  // For ACV: Fixed costs + Recurring SaaS Fee (quantity represents months used, no contract duration multiplier)
  const calculateGrandRevenue = () => {
    return Object.keys(costData).reduce((sum, milestoneId) => {
      const sections = costData[milestoneId] || [];
      // Check if forward-deployed exists - if so, platform-fee and recurring-saas-fee are merged with it
      const hasForwardDeployed = sections.some(s => s.id === 'forward-deployed');
      const milestoneRevenue = sections.reduce((sectionSum, section) => {
        // Skip platform-fee section if forward-deployed exists (to avoid double-counting)
        if (section.id === 'platform-fee' && hasForwardDeployed) {
          return sectionSum;
        }
        // Skip recurring-saas-fee section if forward-deployed exists (it will be included in forward-deployed calculation)
        if (section.id === 'recurring-saas-fee' && hasForwardDeployed) {
          return sectionSum;
        }
        // For forward-deployed, include merged platform-fee and recurring-saas-fee revenue
        // Platform Fee is separate per milestone and should be included in totals
        if (section.id === 'forward-deployed') {
          const baseRevenue = calculateSectionRevenue(milestoneId, section.id);
          const platformFeeSection = sections.find(s => s.id === 'platform-fee');
          const platformFeeRevenue = platformFeeSection 
            ? calculateSectionRevenue(milestoneId, 'platform-fee') 
            : 0;
          const recurringSaaSFeeSection = sections.find(s => s.id === 'recurring-saas-fee');
          const recurringSaaSFeeRevenue = recurringSaaSFeeSection 
            ? calculateSectionRevenue(milestoneId, 'recurring-saas-fee') 
            : 0;
          return sectionSum + baseRevenue + platformFeeRevenue + recurringSaaSFeeRevenue;
        }
        // For standalone recurring-saas-fee (not merged with forward-deployed)
        if (section.type === 'recurring-saas-fee') {
          return sectionSum + calculateSectionRevenue(milestoneId, section.id);
        }
        return sectionSum + calculateSectionRevenue(milestoneId, section.id);
      }, 0);
      return sum + milestoneRevenue;
    }, 0);
  };
  
  // Function to calculate TCV (Total Contract Value) based on duration
  // For TCV: Fixed costs + Recurring SaaS Fee (quantity represents months used, no contract duration multiplier)
  const calculateTCV = () => {
    return Object.keys(costData).reduce((sum, milestoneId) => {
      const sections = costData[milestoneId] || [];
      // Check if forward-deployed exists - if so, platform-fee and recurring-saas-fee are merged with it
      const hasForwardDeployed = sections.some(s => s.id === 'forward-deployed');
      const milestoneRevenue = sections.reduce((sectionSum, section) => {
        // Skip platform-fee section if forward-deployed exists (to avoid double-counting)
        if (section.id === 'platform-fee' && hasForwardDeployed) {
          return sectionSum;
        }
        // Skip recurring-saas-fee section if forward-deployed exists (it will be included in forward-deployed calculation)
        if (section.id === 'recurring-saas-fee' && hasForwardDeployed) {
          return sectionSum;
        }
        // For forward-deployed, include merged platform-fee and recurring-saas-fee revenue
        // Platform Fee is separate per milestone and should be included in totals
        if (section.id === 'forward-deployed') {
          const baseRevenue = calculateSectionRevenue(milestoneId, section.id);
          const platformFeeSection = sections.find(s => s.id === 'platform-fee');
          const platformFeeRevenue = platformFeeSection 
            ? calculateSectionRevenue(milestoneId, 'platform-fee') 
            : 0;
          const recurringSaaSFeeSection = sections.find(s => s.id === 'recurring-saas-fee');
          const recurringSaaSFeeRevenue = recurringSaaSFeeSection 
            ? calculateSectionRevenue(milestoneId, 'recurring-saas-fee') 
            : 0;
          return sectionSum + baseRevenue + platformFeeRevenue + recurringSaaSFeeRevenue;
        }
        // For standalone recurring-saas-fee (not merged with forward-deployed)
        if (section.type === 'recurring-saas-fee') {
          return sectionSum + calculateSectionRevenue(milestoneId, section.id);
        }
        // For fixed costs (expert-network, forward-deployed, platform-fee), use annual value
        return sectionSum + calculateSectionRevenue(milestoneId, section.id);
      }, 0);
      return sum + milestoneRevenue;
    }, 0);
  };
  
  // Function to calculate total Recurring SaaS Fee across all milestones
  // Sums up the actual est revenue (quotePricePerMonth * quantity) for each item
  // Quantity represents months used, so this is the total revenue (not monthly rate)
  const calculateTotalMonthlySaaSRate = () => {
    return Object.keys(costData).reduce((totalMonthlyRate, milestoneId) => {
      const sections = costData[milestoneId] || [];
      const hasForwardDeployed = sections.some(s => s.id === 'forward-deployed');
      const milestoneMonthlyRate = sections.reduce((sectionSum, section) => {
        // Skip if merged with forward-deployed (will be counted in forward-deployed)
        if (section.id === 'recurring-saas-fee' && hasForwardDeployed) {
          return sectionSum;
        }
        // Only process recurring-saas-fee sections
        if (section.type === 'recurring-saas-fee') {
          const items = section.items as PlatformFeeItem[];
          return items.reduce((itemSum, item) => {
            const suggestedRatePerMonth = item.suggestedPrice ?? item.ratePerUnit ?? 150;
            const quoteRatePerMonth = item.quotePrice ?? suggestedRatePerMonth;
            // Est revenue per month = quotePricePerMonth * quantity (quantity represents months or multiplier)
            // This matches the est revenue calculation in VolumeAndPricingStep
            const estRevenuePerMonth = quoteRatePerMonth * (item.quantity || 1);
            return itemSum + estRevenuePerMonth;
          }, sectionSum);
        }
        // If forward-deployed exists, include its merged recurring-saas-fee
        if (section.id === 'forward-deployed') {
          const recurringSaaSFeeSection = sections.find(s => s.id === 'recurring-saas-fee' && s.items && s.items.length > 0);
          if (recurringSaaSFeeSection) {
            const items = recurringSaaSFeeSection.items as PlatformFeeItem[];
            return items.reduce((itemSum, item) => {
              const suggestedRatePerMonth = item.suggestedPrice ?? item.ratePerUnit ?? 150;
              const quoteRatePerMonth = item.quotePrice ?? suggestedRatePerMonth;
              // Est revenue per month = quotePricePerMonth * quantity
              const estRevenuePerMonth = quoteRatePerMonth * (item.quantity || 1);
              return itemSum + estRevenuePerMonth;
            }, sectionSum);
          }
        }
        return sectionSum;
      }, 0);
      return totalMonthlyRate + milestoneMonthlyRate;
    }, 0);
  };
  
  // Function to calculate total Recurring SaaS Fee for ACV
  // Quantity already represents months used, so no need to multiply by 12
  const calculateAnnualSaaSFee = () => {
    return calculateTotalMonthlySaaSRate();
  };
  
  // Function to calculate total Recurring SaaS Fee for TCV
  // Quantity already represents months used, so no need to multiply by contract duration
  const calculateTotalSaaSFee = () => {
    return calculateTotalMonthlySaaSRate();
  };
  
  return <div className="min-h-screen bg-white">
      {/* Breadcrumb */}
      <div className="border-b border-gray-200 px-8 py-3">
        <div className="flex items-center gap-2 text-xs text-gray-600">
          <Link to="/" className="hover:text-gray-900">
            Invisible
          </Link>
          <ArrowRight size={12} />
          <Link to="/configure" className="hover:text-gray-900">
            Configure
          </Link>
          <ArrowRight size={12} />
          <Link to="/volume" className="hover:text-gray-900">
            Volume & Pricing
          </Link>
          <ArrowRight size={12} />
          <span className="font-medium text-gray-900">Review Pricing</span>
        </div>
      </div>
      {/* Header */}
      <div className="border-b border-gray-200 px-8 py-6">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-3xl font-semibold mb-1">Pricing Review</h1>
            <p className="text-gray-600 text-sm">
              Review your complete pricing breakdown
            </p>
          </div>
          <button className="flex items-center gap-2 px-3 py-1.5 border border-gray-300 rounded-lg text-xs font-medium hover:bg-gray-50">
            <Download size={14} />
            Export Quote
          </button>
        </div>
      </div>
      {/* Content */}
      <div className="px-8 py-6 max-w-7xl mx-auto">
        {/* Compact Milestone Breakdown */}
        <div className="mb-8"></div>
        {/* Pricing Calculator */}
        <div className="border border-gray-200 rounded-lg p-6 mb-8">
          <h2 className="text-xl font-semibold mb-6">Terms & Pricing</h2>
          {/* Date and Duration */}
          <div className="grid grid-cols-2 gap-6 mb-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Subscription start date
              </label>
              <input type="date" value={subscriptionStart} onChange={e => setSubscriptionStart(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Duration
              </label>
              <select value={duration} onChange={e => setDuration(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm">
                <option value="12">12 months</option>
                <option value="24">24 months</option>
                <option value="36">36 months</option>
              </select>
            </div>
          </div>
          {/* Billing and Payment */}
          <div className="grid grid-cols-2 gap-6 mb-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Billing frequency
              </label>
              <select value={billingFrequency} onChange={e => setBillingFrequency(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm">
                <option value="annual-upfront">Annual upfront</option>
                <option value="monthly">Monthly</option>
                <option value="quarterly">Quarterly</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Payment terms
              </label>
              <select value={paymentTerms} onChange={e => setPaymentTerms(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm">
                <option value="net-30">Net 30</option>
                <option value="net-60">Net 60</option>
                <option value="net-90">Net 90</option>
              </select>
            </div>
          </div>
          {/* Milestones Table */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-base font-semibold">Milestones</h3>
              <button className="text-xs text-blue-600 hover:text-blue-700 font-medium">
                Edit Calculator
              </button>
            </div>
            <div className="border border-gray-200 rounded-lg overflow-hidden">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-3 py-2 text-left text-xs font-medium text-gray-500">
                      Milestones
                    </th>
                    <th className="px-3 py-2 text-right text-xs font-medium text-gray-500">
                      Annual Contract Value
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {milestonesWithData.map(milestone => {
                  const sections = costData[milestone.id] || [];
                  // Check if forward-deployed exists - if so, platform-fee and recurring-saas-fee are merged with it
                  const hasForwardDeployed = sections.some(s => s.id === 'forward-deployed');
                  // Calculate milestone total as sum of all section revenues (ACV - always 12 months for Recurring SaaS Fee)
                  const acvMonths = 12; // ACV always uses 12 months for Recurring SaaS Fee
                  const milestoneRevenue = sections.reduce((sum, section) => {
                    // Skip platform-fee section if forward-deployed exists (to avoid double-counting)
                    if (section.id === 'platform-fee' && hasForwardDeployed) {
                      return sum;
                    }
                    // Skip recurring-saas-fee section if forward-deployed exists (it will be included in forward-deployed calculation)
                    if (section.id === 'recurring-saas-fee' && hasForwardDeployed) {
                      return sum;
                    }
                    // For forward-deployed, include merged platform-fee and recurring-saas-fee revenue (using 12 months for ACV)
                    // Platform Fee is separate per milestone and should be included in totals
                    if (section.id === 'forward-deployed') {
                      const baseRevenue = calculateSectionRevenue(milestone.id, section.id);
                      const platformFeeSection = sections.find(s => s.id === 'platform-fee');
                      const platformFeeRevenue = platformFeeSection 
                        ? calculateSectionRevenue(milestone.id, 'platform-fee') 
                        : 0;
                      const recurringSaaSFeeSection = sections.find(s => s.id === 'recurring-saas-fee');
                      const recurringSaaSFeeRevenue = recurringSaaSFeeSection 
                        ? calculateSectionRevenue(milestone.id, 'recurring-saas-fee', acvMonths) 
                        : 0;
                      return sum + baseRevenue + platformFeeRevenue + recurringSaaSFeeRevenue;
                    }
                    // For standalone recurring-saas-fee (not merged with forward-deployed), always use 12 months for ACV
                    if (section.type === 'recurring-saas-fee') {
                      return sum + calculateSectionRevenue(milestone.id, section.id, acvMonths);
                    }
                    return sum + calculateSectionRevenue(milestone.id, section.id);
                  }, 0);
                  const isExpanded = expandedMilestones[milestone.id];
                  return <Fragment key={milestone.id}>
                        {/* Main Milestone Row */}
                        <tr className="hover:bg-gray-50 cursor-pointer" onClick={() => toggleMilestone(milestone.id)}>
                          <td className="px-3 py-2 text-sm">
                            <div className="flex items-center gap-2">
                              {isExpanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                              <span className="font-medium">
                                {milestone.name}
                              </span>
                            </div>
                          </td>
                          <td className="px-3 py-2 text-sm font-semibold text-right">
                            $
                            {milestoneRevenue.toLocaleString('en-US', {
                          minimumFractionDigits: 2
                        })}
                          </td>
                        </tr>
                        {/* Expanded Section Rows */}
                        {isExpanded && sections.map(section => {
                      // Only show sections that have items (were actually configured)
                      if (!section.items || section.items.length === 0) {
                        return null;
                      }
                      // Skip platform-fee section if it's being merged with forward-deployed
                      if (section.id === 'platform-fee' && sections.some(s => s.id === 'forward-deployed')) {
                        return null;
                      }
                      // Skip recurring-saas-fee section if forward-deployed exists (it will be merged with forward-deployed)
                      if (section.id === 'recurring-saas-fee' && sections.some(s => s.id === 'forward-deployed')) {
                        return null;
                      }
                      // Calculate section revenue - Recurring SaaS Fee uses quantity directly (no contract duration multiplier)
                      let sectionRevenue = calculateSectionRevenue(milestone.id, section.id);
                      // For forward-deployed, include platform-fee and recurring-saas-fee in the display
                      if (section.id === 'forward-deployed') {
                        const platformFeeSection = sections.find(s => s.id === 'platform-fee');
                        if (platformFeeSection) {
                          sectionRevenue += calculateSectionRevenue(milestone.id, 'platform-fee');
                        }
                        const recurringSaaSFeeSection = sections.find(s => s.id === 'recurring-saas-fee');
                        if (recurringSaaSFeeSection) {
                          sectionRevenue += calculateSectionRevenue(milestone.id, 'recurring-saas-fee');
                        }
                      }
                      // Determine section display name
                      let sectionName = section.name;
                      if (section.id === 'expert-network') {
                        sectionName = 'Expert Network';
                      } else if (section.id === 'forward-deployed') {
                        sectionName = 'Product Services';
                      } else if (section.id === 'platform-fee') {
                        sectionName = 'Platform Fee';
                      } else if (section.id === 'recurring-saas-fee') {
                        const saasQuantity = getRecurringSaaSFeeQuantity(milestone.id);
                        sectionName = saasQuantity > 0 
                          ? `Recurring SaaS (${saasQuantity} ${saasQuantity === 1 ? 'month' : 'months'})`
                          : 'Recurring SaaS (per month)';
                      }
                      
                      // For Product Services (forward-deployed), show expandable breakdown
                      if (section.id === 'forward-deployed') {
                        const isProductServicesExpanded = expandedProductServices[milestone.id] ?? true;
                        const fdeItems = section.items as CostItem[];
                        const fdeRevenue = calculateSectionRevenue(milestone.id, 'forward-deployed');
                        // Include platform fee revenue if platform-fee section exists and has items (it will be merged with forward-deployed)
                        const platformFeeSection = sections.find(s => s.id === 'platform-fee' && s.items && s.items.length > 0);
                        const platformFeeRevenue = platformFeeSection ? calculateSectionRevenue(milestone.id, 'platform-fee') : 0;
                        // Include recurring SaaS fee revenue if recurring-saas-fee section exists and has items
                        // Only show if the section exists in costData with items (i.e., was selected in Configuration)
                        const recurringSaaSFeeSection = sections.find(s => s.id === 'recurring-saas-fee' && s.items && s.items.length > 0);
                        // Get monthly rate for annotation
                        let recurringSaaSFeeMonthlyRate = 0;
                        if (recurringSaaSFeeSection && recurringSaaSFeeSection.items.length > 0) {
                          const item = recurringSaaSFeeSection.items[0] as PlatformFeeItem;
                          recurringSaaSFeeMonthlyRate = item.quotePrice ?? item.suggestedPrice ?? item.ratePerUnit ?? 150;
                        }
                        const recurringSaaSFeeRevenue = recurringSaaSFeeSection ? calculateSectionRevenue(milestone.id, 'recurring-saas-fee') : 0;
                        const fdeHours = getFDEHours(milestone.id);
                        const recurringSaaSFeeQuantity = getRecurringSaaSFeeQuantity(milestone.id);
                        
                        return <Fragment key={`${milestone.id}-${section.id}`}>
                                <tr className="bg-gray-50">
                                  <td className="px-3 py-2 text-xs pl-10">
                                    <div className="flex items-center gap-2">
                                      <button 
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          toggleProductServices(milestone.id);
                                        }}
                                        className="flex items-center gap-1 hover:bg-gray-100 rounded px-1 -ml-1"
                                      >
                                        {isProductServicesExpanded ? <ChevronDown size={12} className="text-gray-400" /> : <ChevronRight size={12} className="text-gray-400" />}
                                        <span className="text-gray-600">
                                          {sectionName}
                                        </span>
                                      </button>
                                    </div>
                                  </td>
                                  <td className="px-3 py-2 text-xs text-right text-gray-600">
                                    $
                                    {sectionRevenue.toLocaleString('en-US', {
                                      minimumFractionDigits: 2
                                    })}
                                  </td>
                                </tr>
                                {isProductServicesExpanded && <>
                                  {fdeRevenue > 0 && fdeItems.length > 0 && <tr className="bg-gray-50">
                                    <td className="px-3 py-2 text-xs pl-16">
                                      <span className="text-gray-500">
                                        ↳ FDEs{fdeHours > 0 ? ` (${fdeHours} hrs)` : ''}
                                      </span>
                                    </td>
                                    <td className="px-3 py-2 text-xs text-right text-gray-500">
                                      $
                                      {fdeRevenue.toLocaleString('en-US', {
                                        minimumFractionDigits: 2
                                      })}
                                    </td>
                                  </tr>}
                                  {platformFeeRevenue > 0 && platformFeeSection && <tr className="bg-gray-50">
                                    <td className="px-3 py-2 text-xs pl-16">
                                      <span className="text-gray-500">
                                        ↳ Platform Fee
                                      </span>
                                    </td>
                                    <td className="px-3 py-2 text-xs text-right text-gray-500">
                                      $
                                      {platformFeeRevenue.toLocaleString('en-US', {
                                        minimumFractionDigits: 2
                                      })}
                                    </td>
                                  </tr>}
                                  {recurringSaaSFeeRevenue > 0 && recurringSaaSFeeSection && <tr className="bg-gray-50">
                                    <td className="px-3 py-2 text-xs pl-16">
                                      <span className="text-gray-500">
                                        ↳ Recurring SaaS{recurringSaaSFeeQuantity > 0 ? ` (${recurringSaaSFeeQuantity} ${recurringSaaSFeeQuantity === 1 ? 'month' : 'months'})` : ''}
                                      </span>
                                    </td>
                                    <td className="px-3 py-2 text-xs text-right text-gray-500">
                                      ${recurringSaaSFeeRevenue.toLocaleString('en-US', {
                                        minimumFractionDigits: 2
                                      })}
                                    </td>
                                  </tr>}
                                </>}
                              </Fragment>;
                      }
                      
                      // For other sections (Expert Network, Platform Fee standalone), show as before
                      return <tr key={`${milestone.id}-${section.id}`} className="bg-gray-50">
                                <td className="px-3 py-2 text-xs pl-10">
                                  <span className="text-gray-600">
                                    {sectionName}
                                  </span>
                                </td>
                                <td className="px-3 py-2 text-xs text-right text-gray-600">
                                  $
                                  {sectionRevenue.toLocaleString('en-US', {
                            minimumFractionDigits: 2
                          })}
                                </td>
                              </tr>;
                    })}
                      </Fragment>;
                })}
                  {/* ACV Summary Row */}
                  <tr className="bg-gray-100 font-semibold border-t-2 border-gray-300">
                    <td className="px-3 py-2 text-sm">ACV (Annual Contract Value)</td>
                    <td className="px-3 py-2 text-sm text-right">
                      $
                      {calculateGrandRevenue().toLocaleString('en-US', {
                      minimumFractionDigits: 2
                    })}
                    </td>
                  </tr>
                  {/* TCV Summary Row */}
                  <tr className="bg-gray-100 font-semibold">
                    <td className="px-3 py-2 text-sm">TCV (Total Contract Value)</td>
                    <td className="px-3 py-2 text-sm text-right">
                      $
                      {calculateTCV().toLocaleString('en-US', {
                      minimumFractionDigits: 2
                    })}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
        {/* Bottom Summary */}
        <div className="flex items-center justify-between border-t border-gray-200 pt-6">
          <div className="flex items-center gap-12">
            <div>
              <div className="text-xs text-gray-600 mb-1">ACV</div>
              <div className="text-2xl font-bold">
                $
                {calculateGrandRevenue().toLocaleString('en-US', {
                minimumFractionDigits: 2
              })}
              </div>
            </div>
            <div>
              <div className="text-xs text-gray-600 mb-1">TCV</div>
              <div className="text-2xl font-bold">
                $
                {calculateTCV().toLocaleString('en-US', {
                minimumFractionDigits: 2
              })}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/volume" className="px-6 py-2.5 border border-gray-300 rounded-lg text-sm font-medium hover:bg-gray-50">
              Back
            </Link>
            <button onClick={() => {
            const tcv = calculateTCV(); // Use TCV calculation that includes duration
            const params = new URLSearchParams();
            params.set('tcv', tcv.toString());
            params.set('term', duration);
            params.set('dealTypes', 'enterprise-transformation');
            // Use actual industry and use case from URL parameters
            const industry = queryParams.get('type') || queryParams.get('industry') || 'AI & Machine Learning';
            const useCase = queryParams.get('useCase') || '';
            params.set('industry', industry);
            if (useCase) {
              params.set('useCase', useCase);
            }
            // Pass payment terms and start date from Pricing Review
            params.set('paymentTerms', paymentTerms);
            params.set('startDate', subscriptionStart);
            navigate(`/quote?${params.toString()}`);
          }} className="px-6 py-2.5 bg-green-600 text-white rounded-lg text-sm font-medium hover:bg-green-700">
              Finish
            </button>
          </div>
        </div>
      </div>
    </div>;
}