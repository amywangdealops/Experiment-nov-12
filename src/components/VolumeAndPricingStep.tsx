import React, { useEffect, useState, Component } from 'react';
import { Link, useLocation, useSearchParams, useNavigate } from 'react-router-dom';
import { ArrowRight, Info, ChevronDown, ChevronRight, Check, AlertCircle, Phone, Mail, MessageSquare, FileText, Headphones, Settings, DollarSign, Shield, TrendingUp, BarChart3, Plus, Minus, Calendar, Clock, Sliders, ExternalLink, Share2, Link2, X, Database, Users, Zap, Target, Trash2 } from 'lucide-react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, AreaChart, Area, PieChart, Pie, Cell } from 'recharts';
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors, DragEndEvent } from '@dnd-kit/core';
import { arrayMove, SortableContext, sortableKeyboardCoordinates, useSortable, horizontalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { RampDrawer } from './RampDrawer';
import { PricingCategoriesTable } from './PricingCategoriesTable';
// Intercom products with pricing details
const products = [{
  id: 'platform-essential',
  name: 'Essential Plan',
  category: 'Core Platform',
  basePrice: 29,
  unit: 'per seat/month',
  unitShort: 'seats',
  volume: 120,
  pricingType: 'Subscription',
  pricingMetric: 'per-seat',
  tiers: [{
    min: 0,
    max: 10,
    price: 29
  }, {
    min: 10,
    max: 50,
    price: 27
  }, {
    min: 50,
    max: Infinity,
    price: 25
  }],
  cost: 10
}, {
  id: 'platform-advanced',
  name: 'Advanced Plan',
  category: 'Core Platform',
  basePrice: 85,
  unit: 'per seat/month',
  unitShort: 'seats',
  volume: 120,
  pricingType: 'Subscription',
  pricingMetric: 'per-seat',
  tiers: [{
    min: 0,
    max: 10,
    price: 85
  }, {
    min: 10,
    max: 50,
    price: 80
  }, {
    min: 50,
    max: Infinity,
    price: 75
  }],
  cost: 30
}, {
  id: 'platform-expert',
  name: 'Expert Plan',
  category: 'Core Platform',
  basePrice: 132,
  unit: 'per seat/month',
  unitShort: 'seats',
  volume: 120,
  pricingType: 'Subscription',
  pricingMetric: 'per-seat',
  tiers: [{
    min: 0,
    max: 10,
    price: 132
  }, {
    min: 10,
    max: 50,
    price: 125
  }, {
    min: 50,
    max: Infinity,
    price: 120
  }],
  cost: 45
}, {
  id: 'fin-ai-agent',
  name: 'Fin AI Agent',
  category: 'AI Services',
  basePrice: 0.99,
  unit: 'per resolution',
  unitShort: 'resolutions',
  volume: 12000,
  pricingType: 'Usage-based',
  pricingMetric: 'per-resolution',
  tiers: [{
    min: 0,
    max: 5000,
    price: 0.99
  }, {
    min: 5000,
    max: 20000,
    price: 0.89
  }, {
    min: 20000,
    max: Infinity,
    price: 0.79
  }],
  cost: 0.35
}, {
  id: 'fin-ai-copilot',
  name: 'Fin AI Copilot',
  category: 'AI Services',
  basePrice: 29,
  unit: 'per seat/month',
  unitShort: 'seats',
  volume: 120,
  pricingType: 'Subscription',
  pricingMetric: 'per-seat',
  tiers: [{
    min: 0,
    max: 10,
    price: 29
  }, {
    min: 10,
    max: 50,
    price: 27
  }, {
    min: 50,
    max: Infinity,
    price: 25
  }],
  cost: 10
}, {
  id: 'proactive-messaging',
  name: 'Proactive Support Plus',
  category: 'Messaging',
  basePrice: 99,
  unit: 'per month (base)',
  unitShort: 'months',
  volume: 12,
  pricingType: 'Subscription',
  pricingMetric: 'base-subscription',
  tiers: [{
    min: 0,
    max: 12,
    price: 99
  }, {
    min: 12,
    max: 24,
    price: 95
  }, {
    min: 24,
    max: Infinity,
    price: 90
  }],
  cost: 35
}, {
  id: 'sms',
  name: 'SMS',
  category: 'Communication Channels',
  basePrice: 0.05,
  unit: 'per segment',
  unitShort: 'segments',
  volume: 60000,
  pricingType: 'Usage-based',
  pricingMetric: 'per-segment',
  tiers: [{
    min: 0,
    max: 10000,
    price: 0.05
  }, {
    min: 10000,
    max: 50000,
    price: 0.045
  }, {
    min: 50000,
    max: Infinity,
    price: 0.04
  }],
  cost: 0.02
}, {
  id: 'whatsapp',
  name: 'WhatsApp',
  category: 'Communication Channels',
  basePrice: 0.06,
  unit: 'per conversation',
  unitShort: 'conversations',
  volume: 24000,
  pricingType: 'Usage-based',
  pricingMetric: 'per-conversation',
  tiers: [{
    min: 0,
    max: 5000,
    price: 0.06
  }, {
    min: 5000,
    max: 20000,
    price: 0.055
  }, {
    min: 20000,
    max: Infinity,
    price: 0.05
  }],
  cost: 0.025
}, {
  id: 'phone',
  name: 'Phone (Fin Voice)',
  category: 'Communication Channels',
  basePrice: 0.0035,
  unit: 'per minute',
  unitShort: 'minutes',
  volume: 360000,
  pricingType: 'Usage-based',
  pricingMetric: 'per-minute',
  tiers: [{
    min: 0,
    max: 100000,
    price: 0.0035
  }, {
    min: 100000,
    max: 500000,
    price: 0.003
  }, {
    min: 500000,
    max: Infinity,
    price: 0.0025
  }],
  cost: 0.001
}, {
  id: 'bulk-email',
  name: 'Bulk Email',
  category: 'Communication Channels',
  basePrice: 0.01,
  unit: 'per email',
  unitShort: 'emails',
  volume: 120000,
  pricingType: 'Usage-based',
  pricingMetric: 'per-email',
  tiers: [{
    min: 0,
    max: 50000,
    price: 0.01
  }, {
    min: 50000,
    max: 200000,
    price: 0.008
  }, {
    min: 200000,
    max: Infinity,
    price: 0.006
  }],
  cost: 0.003
}];
// Pricing guardrails
const pricingGuardrails = {
  marginBands: [{
    min: 0,
    max: 100000,
    minMargin: 0.4
  }, {
    min: 100000,
    max: 500000,
    minMargin: 0.35
  }, {
    min: 500000,
    max: 1000000,
    minMargin: 0.3
  }, {
    min: 1000000,
    max: Infinity,
    minMargin: 0.25
  }],
  contractTerms: [{
    months: 12,
    marginAdjustment: 0
  }, {
    months: 24,
    marginAdjustment: -0.02
  }, {
    months: 36,
    marginAdjustment: -0.05
  }],
  competitorAdjustments: {
    'Manual Processes': 0,
    'In-house Team': -0.02,
    'Competitor AI': -0.05
  },
  approvalLevels: [{
    threshold: 0.3,
    level: 'VP of Sales',
    color: 'red'
  }, {
    threshold: 0.11,
    level: 'Manager',
    color: 'amber'
  }, {
    threshold: 0,
    level: 'None',
    color: 'green'
  }]
};
// Deployment models
const deploymentModels = [{
  id: 'poc-production',
  name: 'POC → Production',
  description: '2-month POC followed by full production rollout'
}, {
  id: 'annual-commitment',
  name: 'Annual Commitment',
  description: 'Standard 12-month contract with monthly billing'
}, {
  id: 'annual-drawdown',
  name: 'Annual Pool with Drawdown',
  description: 'Annual volume commitment with monthly drawdown'
}, {
  id: 'multi-year',
  name: 'Multi-Year Contract',
  description: '2-3 year commitment with additional discounts'
}];
// AI development seasonality patterns
const seasonalityPatterns = [{
  id: 'standard',
  name: 'Standard Distribution',
  distribution: [25, 25, 25, 25]
}, {
  id: 'model-training',
  name: 'Model Training Cycle',
  distribution: [15, 35, 35, 15]
}, {
  id: 'product-launch',
  name: 'Product Launch',
  distribution: [20, 20, 25, 35]
}, {
  id: 'research-cycle',
  name: 'Research Cycle',
  distribution: [22, 28, 28, 22]
}];
// Pricing metrics options
const pricingMetrics = [{
  id: 'per-seat',
  name: 'Per Seat/Month',
  icon: Users,
  description: 'Fixed monthly fee per agent or user seat',
  defaultFor: ['platform-essential', 'platform-advanced', 'platform-expert', 'fin-ai-copilot']
}, {
  id: 'per-resolution',
  name: 'Per Resolution',
  icon: Check,
  description: 'Pay per successful AI-resolved conversation',
  defaultFor: ['fin-ai-agent']
}, {
  id: 'per-segment',
  name: 'Per Message Segment',
  icon: MessageSquare,
  description: 'Pay per SMS segment sent or received',
  defaultFor: ['sms']
}, {
  id: 'per-conversation',
  name: 'Per 24-hour Conversation',
  icon: MessageSquare,
  description: 'Pay per WhatsApp conversation window',
  defaultFor: ['whatsapp']
}, {
  id: 'per-minute',
  name: 'Per Minute',
  icon: Phone,
  description: 'Pay per minute of voice call',
  defaultFor: ['phone']
}, {
  id: 'per-email',
  name: 'Per Email Sent',
  icon: Mail,
  description: 'Pay per bulk email sent',
  defaultFor: ['bulk-email']
}, {
  id: 'base-subscription',
  name: 'Base Subscription',
  icon: DollarSign,
  description: 'Fixed monthly base fee with included usage',
  defaultFor: ['proactive-messaging']
}];
// Get pricing metric display name
const getPricingMetricName = (metricId: string) => {
  switch (metricId) {
    case 'per-seat':
      return 'Per Seat/Month';
    case 'per-resolution':
      return 'Per Resolution';
    case 'per-segment':
      return 'Per Message Segment';
    case 'per-conversation':
      return 'Per 24-hour Conversation';
    case 'per-minute':
      return 'Per Minute';
    case 'per-email':
      return 'Per Email Sent';
    case 'base-subscription':
      return 'Base Subscription';
    default:
      return metricId;
  }
};
// Helper function to convert kebab-case to Title Case
const formatTabName = (id: string) => {
  return id.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
};
// Use case display names
const useCaseNames: Record<string, string> = {
  'ai-agent-deployment': 'AI Agent Deployment',
  'document-review': 'Document Review',
  'deep-research': 'Deep Research'
};
// Milestone data with names and descriptions
const milestones = [{
  id: 'process-setup',
  name: 'Process Setup',
  description: 'Establish processes and foundational infrastructure'
}, {
  id: 'automation-buildout',
  name: 'Automation Buildout',
  description: 'Build and configure automation workflows'
}, {
  id: 'full-deployment',
  name: 'Full Deployment',
  description: 'Deploy solution across entire organization'
}];
interface CostItem {
  id: string;
  locale: string;
  difficulty: string;
  promptGenMin: number;
  reviewMin: number;
  rejectionRate: number;
  hourlyRate: number;
  taskVolume: number;
  quotePrice?: number; // Configurable quote price
}
interface PlatformFeeItem {
  id: string;
  feeType: string;
  unit: string;
  quantity: number;
  ratePerUnit: number;
  durationMonths: number;
  productName?: string; // For merged table
  suggestedPrice?: number;
  quotePrice?: number;
  discount?: number;
}
interface ResourceSection {
  id: string;
  name: string;
  type: 'resource' | 'platform-fee' | 'recurring-saas-fee';
  items: CostItem[] | PlatformFeeItem[];
  expanded: boolean;
}
// Add SortableTab component before VolumeAndPricingStep
interface SortableTabProps {
  milestoneId: string;
  milestone: any;
  index: number;
  isActive: boolean;
  onSelect: () => void;
  onRemove: () => void;
  canRemove: boolean;
}
const SortableTab: React.FC<SortableTabProps> = ({
  milestoneId,
  milestone,
  index,
  isActive,
  onSelect,
  onRemove,
  canRemove
}) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging
  } = useSortable({
    id: milestoneId
  });
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1
  };
  return <div ref={setNodeRef} style={style} className="relative group flex items-center">
      {/* Drag Handle */}
      <div {...attributes} {...listeners} className="cursor-grab active:cursor-grabbing px-1 py-2.5 hover:bg-gray-100 rounded-l-lg">
        <div className="flex flex-col gap-0.5">
          <div className="w-3 h-0.5 bg-gray-400 rounded"></div>
          <div className="w-3 h-0.5 bg-gray-400 rounded"></div>
          <div className="w-3 h-0.5 bg-gray-400 rounded"></div>
        </div>
      </div>
      {/* Clickable Tab */}
      <button onClick={onSelect} title={milestone.description} className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium whitespace-nowrap border-b-2 transition-colors ${isActive ? 'border-black text-black' : 'border-transparent text-gray-600 hover:text-gray-900'}`}>
        <span className={`flex items-center justify-center w-6 h-6 rounded-full text-xs ${isActive ? 'bg-black text-white' : 'bg-gray-200 text-gray-600'}`}>
          {index + 1}
        </span>
        <span>{milestone.name}</span>
      </button>
      {/* Remove Button */}
      {canRemove && <button onClick={onRemove} className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-xs hover:bg-red-600 z-10">
          ×
        </button>}
    </div>;
};
interface VolumeAndPricingStepProps {
  opportunity?: any;
}
// Utility functions for formatting numeric inputs
const formatNumberInput = (value: number | string): string => {
  if (value === '' || value === null || value === undefined) return '';
  const num = typeof value === 'string' ? parseFloat(value.replace(/,/g, '')) : value;
  if (isNaN(num)) return '';
  // Format with 2 decimal places and comma separators
  return num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
};

const parseNumberInput = (value: string): number => {
  // Remove commas and parse to number, limit to 2 decimal places
  const cleaned = value.replace(/,/g, '');
  const num = parseFloat(cleaned);
  if (isNaN(num)) return 0;
  // Round to 2 decimal places
  return Math.round(num * 100) / 100;
};

const VolumeAndPricingStep: React.FC<VolumeAndPricingStepProps> = ({
  opportunity
}) => {
  const navigate = useNavigate();
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  // Read milestone order from URL params or use default
  const milestonesParam = searchParams.get('milestones');
  const initialMilestones = milestonesParam ? milestonesParam.split(',').filter(Boolean) : ['process-setup', 'automation-buildout', 'full-deployment'];
  const [activeTab, setActiveTab] = useState<string>(initialMilestones[0] || 'process-setup');
  const [selectedMilestones, setSelectedMilestones] = useState<string[]>(initialMilestones);
  // Add state for default task volumes per milestone and section
  const [defaultTaskVolumes, setDefaultTaskVolumes] = useState<Record<string, Record<string, number>>>({
    'process-setup': {
      'expert-network': 300,
      'forward-deployed': 20
    },
    'automation-buildout': {
      'expert-network': 300,
      'forward-deployed': 20
    },
    'full-deployment': {
      'expert-network': 300,
      'forward-deployed': 20
    }
  });
  const localeOptions = ['en-US', 'zh-CN', 'es-US', 'es-ES', 'es-MX', 'es-CL', 'zh-US'];
  const difficultyOptions = ['Easy', 'Medium', 'Hard'];
  const feeTypeOptions = ['Platform Fee'];
  // Initialize with independent milestone configurations including Platform Fee by default
  const [costData, setCostData] = useState<Record<string, ResourceSection[]>>({
    'process-setup': [{
      id: 'expert-network',
      name: 'Expert Network',
      type: 'resource',
      expanded: true,
      items: [{
        id: '1',
        locale: 'en-US',
        difficulty: 'Easy',
        promptGenMin: 2,
        reviewMin: 1,
        rejectionRate: 5,
        hourlyRate: 60,
        taskVolume: 300
      }, {
        id: '2',
        locale: 'en-US',
        difficulty: 'Medium',
        promptGenMin: 3.5,
        reviewMin: 1.5,
        rejectionRate: 5,
        hourlyRate: 62,
        taskVolume: 300
      }, {
        id: '3',
        locale: 'en-US',
        difficulty: 'Hard',
        promptGenMin: 5,
        reviewMin: 2,
        rejectionRate: 5,
        hourlyRate: 65,
        taskVolume: 300
      }, {
        id: '4',
        locale: 'zh-CN',
        difficulty: 'Easy',
        promptGenMin: 2,
        reviewMin: 1,
        rejectionRate: 5,
        hourlyRate: 55,
        taskVolume: 300
      }, {
        id: '5',
        locale: 'zh-CN',
        difficulty: 'Medium',
        promptGenMin: 3.5,
        reviewMin: 1.5,
        rejectionRate: 5,
        hourlyRate: 57,
        taskVolume: 300
      }, {
        id: '6',
        locale: 'zh-CN',
        difficulty: 'Hard',
        promptGenMin: 5,
        reviewMin: 2,
        rejectionRate: 5,
        hourlyRate: 60,
        taskVolume: 300
      }, {
        id: '7',
        locale: 'es-US',
        difficulty: 'Easy',
        promptGenMin: 2,
        reviewMin: 1,
        rejectionRate: 5,
        hourlyRate: 58,
        taskVolume: 300
      }, {
        id: '8',
        locale: 'es-US',
        difficulty: 'Medium',
        promptGenMin: 3.5,
        reviewMin: 1.5,
        rejectionRate: 5,
        hourlyRate: 60,
        taskVolume: 300
      }, {
        id: '9',
        locale: 'es-US',
        difficulty: 'Hard',
        promptGenMin: 5,
        reviewMin: 2,
        rejectionRate: 5,
        hourlyRate: 63,
        taskVolume: 300
      }, {
        id: '10',
        locale: 'es-ES',
        difficulty: 'Easy',
        promptGenMin: 2,
        reviewMin: 1,
        rejectionRate: 5,
        hourlyRate: 56,
        taskVolume: 300
      }, {
        id: '11',
        locale: 'es-ES',
        difficulty: 'Medium',
        promptGenMin: 3.5,
        reviewMin: 1.5,
        rejectionRate: 5,
        hourlyRate: 59,
        taskVolume: 300
      }, {
        id: '12',
        locale: 'es-MX',
        difficulty: 'Hard',
        promptGenMin: 5,
        reviewMin: 2,
        rejectionRate: 5,
        hourlyRate: 62,
        taskVolume: 300
      }, {
        id: '13',
        locale: 'es-CL',
        difficulty: 'Easy',
        promptGenMin: 2,
        reviewMin: 1,
        rejectionRate: 5,
        hourlyRate: 57,
        taskVolume: 300
      }, {
        id: '14',
        locale: 'zh-US',
        difficulty: 'Medium',
        promptGenMin: 3.5,
        reviewMin: 1.5,
        rejectionRate: 5,
        hourlyRate: 61,
        taskVolume: 300
      }]
    }, {
      id: 'forward-deployed',
      name: 'Forward Deployed Engineers',
      type: 'resource',
      expanded: true,
      items: [{
        id: '1',
        locale: 'en-US',
        difficulty: 'Easy',
        promptGenMin: 3,
        reviewMin: 2,
        rejectionRate: 5,
        hourlyRate: 50,
        taskVolume: 20
      }, {
        id: '2',
        locale: 'en-US',
        difficulty: 'Hard',
        promptGenMin: 4,
        reviewMin: 2,
        rejectionRate: 5,
        hourlyRate: 55,
        taskVolume: 20
      }, {
        id: '3',
        locale: 'zh-CN',
        difficulty: 'Easy',
        promptGenMin: 3,
        reviewMin: 2,
        rejectionRate: 5,
        hourlyRate: 65,
        taskVolume: 20
      }, {
        id: '4',
        locale: 'zh-CN',
        difficulty: 'Hard',
        promptGenMin: 4,
        reviewMin: 2,
        rejectionRate: 5,
        hourlyRate: 50,
        taskVolume: 20
      }, {
        id: '5',
        locale: 'es-US',
        difficulty: 'Easy',
        promptGenMin: 3,
        reviewMin: 2,
        rejectionRate: 5,
        hourlyRate: 68,
        taskVolume: 20
      }, {
        id: '6',
        locale: 'es-US',
        difficulty: 'Hard',
        promptGenMin: 4,
        reviewMin: 2,
        rejectionRate: 5,
        hourlyRate: 53,
        taskVolume: 20
      }, {
        id: '7',
        locale: 'es-ES',
        difficulty: 'Easy',
        promptGenMin: 3,
        reviewMin: 2,
        rejectionRate: 5,
        hourlyRate: 66,
        taskVolume: 20
      }, {
        id: '8',
        locale: 'es-MX',
        difficulty: 'Hard',
        promptGenMin: 4,
        reviewMin: 2,
        rejectionRate: 5,
        hourlyRate: 52,
        taskVolume: 20
      }, {
        id: '9',
        locale: 'es-CL',
        difficulty: 'Easy',
        promptGenMin: 3,
        reviewMin: 2,
        rejectionRate: 5,
        hourlyRate: 67,
        taskVolume: 20
      }, {
        id: '10',
        locale: 'zh-US',
        difficulty: 'Hard',
        promptGenMin: 4,
        reviewMin: 2,
        rejectionRate: 5,
        hourlyRate: 54,
        taskVolume: 20
      }]
    }, {
      id: 'recurring-saas-fee',
      name: 'Recurring SaaS Fee',
      type: 'recurring-saas-fee',
      expanded: true,
      items: [{
        id: '1',
        feeType: 'Recurring SaaS Fee',
        productName: 'Recurring SaaS (per month)',
        unit: 'month',
        quantity: 1,
        ratePerUnit: 10000,
        suggestedPrice: 10000,
        quotePrice: 10000,
        durationMonths: 0
      }] as PlatformFeeItem[]
    }],
    'automation-buildout': [{
      id: 'expert-network',
      name: 'Expert Network',
      type: 'resource',
      expanded: true,
      items: [{
        id: '1',
        locale: 'en-US',
        difficulty: 'Easy',
        promptGenMin: 2,
        reviewMin: 1,
        rejectionRate: 5,
        hourlyRate: 60,
        taskVolume: 300
      }, {
        id: '2',
        locale: 'en-US',
        difficulty: 'Medium',
        promptGenMin: 3.5,
        reviewMin: 1.5,
        rejectionRate: 5,
        hourlyRate: 62,
        taskVolume: 300
      }, {
        id: '3',
        locale: 'en-US',
        difficulty: 'Hard',
        promptGenMin: 5,
        reviewMin: 2,
        rejectionRate: 5,
        hourlyRate: 65,
        taskVolume: 300
      }, {
        id: '4',
        locale: 'zh-CN',
        difficulty: 'Easy',
        promptGenMin: 2,
        reviewMin: 1,
        rejectionRate: 5,
        hourlyRate: 55,
        taskVolume: 300
      }, {
        id: '5',
        locale: 'zh-CN',
        difficulty: 'Medium',
        promptGenMin: 3.5,
        reviewMin: 1.5,
        rejectionRate: 5,
        hourlyRate: 57,
        taskVolume: 300
      }, {
        id: '6',
        locale: 'zh-CN',
        difficulty: 'Hard',
        promptGenMin: 5,
        reviewMin: 2,
        rejectionRate: 5,
        hourlyRate: 60,
        taskVolume: 300
      }, {
        id: '7',
        locale: 'es-US',
        difficulty: 'Easy',
        promptGenMin: 2,
        reviewMin: 1,
        rejectionRate: 5,
        hourlyRate: 58,
        taskVolume: 300
      }, {
        id: '8',
        locale: 'es-US',
        difficulty: 'Medium',
        promptGenMin: 3.5,
        reviewMin: 1.5,
        rejectionRate: 5,
        hourlyRate: 60,
        taskVolume: 300
      }, {
        id: '9',
        locale: 'es-US',
        difficulty: 'Hard',
        promptGenMin: 5,
        reviewMin: 2,
        rejectionRate: 5,
        hourlyRate: 63,
        taskVolume: 300
      }, {
        id: '10',
        locale: 'es-ES',
        difficulty: 'Easy',
        promptGenMin: 2,
        reviewMin: 1,
        rejectionRate: 5,
        hourlyRate: 56,
        taskVolume: 300
      }, {
        id: '11',
        locale: 'es-ES',
        difficulty: 'Medium',
        promptGenMin: 3.5,
        reviewMin: 1.5,
        rejectionRate: 5,
        hourlyRate: 59,
        taskVolume: 300
      }, {
        id: '12',
        locale: 'es-MX',
        difficulty: 'Hard',
        promptGenMin: 5,
        reviewMin: 2,
        rejectionRate: 5,
        hourlyRate: 62,
        taskVolume: 300
      }, {
        id: '13',
        locale: 'es-CL',
        difficulty: 'Easy',
        promptGenMin: 2,
        reviewMin: 1,
        rejectionRate: 5,
        hourlyRate: 57,
        taskVolume: 300
      }, {
        id: '14',
        locale: 'zh-US',
        difficulty: 'Medium',
        promptGenMin: 3.5,
        reviewMin: 1.5,
        rejectionRate: 5,
        hourlyRate: 61,
        taskVolume: 300
      }]
    }, {
      id: 'forward-deployed',
      name: 'Forward Deployed Engineers',
      type: 'resource',
      expanded: true,
      items: [{
        id: '1',
        locale: 'en-US',
        difficulty: 'Easy',
        promptGenMin: 3,
        reviewMin: 2,
        rejectionRate: 5,
        hourlyRate: 50,
        taskVolume: 20
      }, {
        id: '2',
        locale: 'en-US',
        difficulty: 'Hard',
        promptGenMin: 4,
        reviewMin: 2,
        rejectionRate: 5,
        hourlyRate: 55,
        taskVolume: 20
      }, {
        id: '3',
        locale: 'zh-CN',
        difficulty: 'Easy',
        promptGenMin: 3,
        reviewMin: 2,
        rejectionRate: 5,
        hourlyRate: 65,
        taskVolume: 20
      }, {
        id: '4',
        locale: 'zh-CN',
        difficulty: 'Hard',
        promptGenMin: 4,
        reviewMin: 2,
        rejectionRate: 5,
        hourlyRate: 50,
        taskVolume: 20
      }, {
        id: '5',
        locale: 'es-US',
        difficulty: 'Easy',
        promptGenMin: 3,
        reviewMin: 2,
        rejectionRate: 5,
        hourlyRate: 68,
        taskVolume: 20
      }, {
        id: '6',
        locale: 'es-US',
        difficulty: 'Hard',
        promptGenMin: 4,
        reviewMin: 2,
        rejectionRate: 5,
        hourlyRate: 53,
        taskVolume: 20
      }, {
        id: '7',
        locale: 'es-ES',
        difficulty: 'Easy',
        promptGenMin: 3,
        reviewMin: 2,
        rejectionRate: 5,
        hourlyRate: 66,
        taskVolume: 20
      }, {
        id: '8',
        locale: 'es-MX',
        difficulty: 'Hard',
        promptGenMin: 4,
        reviewMin: 2,
        rejectionRate: 5,
        hourlyRate: 52,
        taskVolume: 20
      }, {
        id: '9',
        locale: 'es-CL',
        difficulty: 'Easy',
        promptGenMin: 3,
        reviewMin: 2,
        rejectionRate: 5,
        hourlyRate: 67,
        taskVolume: 20
      }, {
        id: '10',
        locale: 'zh-US',
        difficulty: 'Hard',
        promptGenMin: 4,
        reviewMin: 2,
        rejectionRate: 5,
        hourlyRate: 54,
        taskVolume: 20
      }]
    }, {
      id: 'recurring-saas-fee',
      name: 'Recurring SaaS Fee',
      type: 'recurring-saas-fee',
      expanded: true,
      items: [{
        id: '1',
        feeType: 'Recurring SaaS Fee',
        productName: 'Recurring SaaS (per month)',
        unit: 'month',
        quantity: 1,
        ratePerUnit: 10000,
        suggestedPrice: 10000,
        quotePrice: 10000,
        durationMonths: 0
      }] as PlatformFeeItem[]
    }],
    'systems-integration': [{
      id: 'expert-network',
      name: 'Expert Network',
      type: 'resource',
      expanded: true,
      items: [{
        id: '1',
        locale: 'en-US',
        difficulty: 'Easy',
        promptGenMin: 2,
        reviewMin: 1,
        rejectionRate: 5,
        hourlyRate: 60,
        taskVolume: 300
      }, {
        id: '2',
        locale: 'en-US',
        difficulty: 'Medium',
        promptGenMin: 3.5,
        reviewMin: 1.5,
        rejectionRate: 5,
        hourlyRate: 62,
        taskVolume: 300
      }, {
        id: '3',
        locale: 'en-US',
        difficulty: 'Hard',
        promptGenMin: 5,
        reviewMin: 2,
        rejectionRate: 5,
        hourlyRate: 65,
        taskVolume: 300
      }, {
        id: '4',
        locale: 'zh-CN',
        difficulty: 'Easy',
        promptGenMin: 2,
        reviewMin: 1,
        rejectionRate: 5,
        hourlyRate: 55,
        taskVolume: 300
      }, {
        id: '5',
        locale: 'zh-CN',
        difficulty: 'Medium',
        promptGenMin: 3.5,
        reviewMin: 1.5,
        rejectionRate: 5,
        hourlyRate: 57,
        taskVolume: 300
      }, {
        id: '6',
        locale: 'zh-CN',
        difficulty: 'Hard',
        promptGenMin: 5,
        reviewMin: 2,
        rejectionRate: 5,
        hourlyRate: 60,
        taskVolume: 300
      }, {
        id: '7',
        locale: 'es-US',
        difficulty: 'Easy',
        promptGenMin: 2,
        reviewMin: 1,
        rejectionRate: 5,
        hourlyRate: 58,
        taskVolume: 300
      }, {
        id: '8',
        locale: 'es-US',
        difficulty: 'Medium',
        promptGenMin: 3.5,
        reviewMin: 1.5,
        rejectionRate: 5,
        hourlyRate: 60,
        taskVolume: 300
      }, {
        id: '9',
        locale: 'es-US',
        difficulty: 'Hard',
        promptGenMin: 5,
        reviewMin: 2,
        rejectionRate: 5,
        hourlyRate: 63,
        taskVolume: 300
      }, {
        id: '10',
        locale: 'es-ES',
        difficulty: 'Easy',
        promptGenMin: 2,
        reviewMin: 1,
        rejectionRate: 5,
        hourlyRate: 56,
        taskVolume: 300
      }, {
        id: '11',
        locale: 'es-ES',
        difficulty: 'Medium',
        promptGenMin: 3.5,
        reviewMin: 1.5,
        rejectionRate: 5,
        hourlyRate: 59,
        taskVolume: 300
      }, {
        id: '12',
        locale: 'es-MX',
        difficulty: 'Hard',
        promptGenMin: 5,
        reviewMin: 2,
        rejectionRate: 5,
        hourlyRate: 62,
        taskVolume: 300
      }, {
        id: '13',
        locale: 'es-CL',
        difficulty: 'Easy',
        promptGenMin: 2,
        reviewMin: 1,
        rejectionRate: 5,
        hourlyRate: 57,
        taskVolume: 300
      }, {
        id: '14',
        locale: 'zh-US',
        difficulty: 'Medium',
        promptGenMin: 3.5,
        reviewMin: 1.5,
        rejectionRate: 5,
        hourlyRate: 61,
        taskVolume: 300
      }]
    }, {
      id: 'forward-deployed',
      name: 'Forward Deployed Engineers',
      type: 'resource',
      expanded: true,
      items: [{
        id: '1',
        locale: 'en-US',
        difficulty: 'Easy',
        promptGenMin: 3,
        reviewMin: 2,
        rejectionRate: 5,
        hourlyRate: 50,
        taskVolume: 20
      }, {
        id: '2',
        locale: 'en-US',
        difficulty: 'Hard',
        promptGenMin: 4,
        reviewMin: 2,
        rejectionRate: 5,
        hourlyRate: 55,
        taskVolume: 20
      }, {
        id: '3',
        locale: 'zh-CN',
        difficulty: 'Easy',
        promptGenMin: 3,
        reviewMin: 2,
        rejectionRate: 5,
        hourlyRate: 65,
        taskVolume: 20
      }, {
        id: '4',
        locale: 'zh-CN',
        difficulty: 'Hard',
        promptGenMin: 4,
        reviewMin: 2,
        rejectionRate: 5,
        hourlyRate: 50,
        taskVolume: 20
      }, {
        id: '5',
        locale: 'es-US',
        difficulty: 'Easy',
        promptGenMin: 3,
        reviewMin: 2,
        rejectionRate: 5,
        hourlyRate: 68,
        taskVolume: 20
      }, {
        id: '6',
        locale: 'es-US',
        difficulty: 'Hard',
        promptGenMin: 4,
        reviewMin: 2,
        rejectionRate: 5,
        hourlyRate: 53,
        taskVolume: 20
      }, {
        id: '7',
        locale: 'es-ES',
        difficulty: 'Easy',
        promptGenMin: 3,
        reviewMin: 2,
        rejectionRate: 5,
        hourlyRate: 66,
        taskVolume: 20
      }, {
        id: '8',
        locale: 'es-MX',
        difficulty: 'Hard',
        promptGenMin: 4,
        reviewMin: 2,
        rejectionRate: 5,
        hourlyRate: 52,
        taskVolume: 20
      }, {
        id: '9',
        locale: 'es-CL',
        difficulty: 'Easy',
        promptGenMin: 3,
        reviewMin: 2,
        rejectionRate: 5,
        hourlyRate: 67,
        taskVolume: 20
      }, {
        id: '10',
        locale: 'zh-US',
        difficulty: 'Hard',
        promptGenMin: 4,
        reviewMin: 2,
        rejectionRate: 5,
        hourlyRate: 54,
        taskVolume: 20
      }]
    }, {
      id: 'recurring-saas-fee',
      name: 'Recurring SaaS Fee',
      type: 'recurring-saas-fee',
      expanded: true,
      items: [{
        id: '1',
        feeType: 'Recurring SaaS Fee',
        productName: 'Recurring SaaS (per month)',
        unit: 'month',
        quantity: 1,
        ratePerUnit: 10000,
        suggestedPrice: 10000,
        quotePrice: 10000,
        durationMonths: 0
      }] as PlatformFeeItem[]
    }],
    'full-deployment': [{
      id: 'expert-network',
      name: 'Expert Network',
      type: 'resource',
      expanded: true,
      items: [{
        id: '1',
        locale: 'en-US',
        difficulty: 'Easy',
        promptGenMin: 2,
        reviewMin: 1,
        rejectionRate: 5,
        hourlyRate: 60,
        taskVolume: 300
      }, {
        id: '2',
        locale: 'en-US',
        difficulty: 'Medium',
        promptGenMin: 3.5,
        reviewMin: 1.5,
        rejectionRate: 5,
        hourlyRate: 62,
        taskVolume: 300
      }, {
        id: '3',
        locale: 'en-US',
        difficulty: 'Hard',
        promptGenMin: 5,
        reviewMin: 2,
        rejectionRate: 5,
        hourlyRate: 65,
        taskVolume: 300
      }, {
        id: '4',
        locale: 'zh-CN',
        difficulty: 'Easy',
        promptGenMin: 2,
        reviewMin: 1,
        rejectionRate: 5,
        hourlyRate: 55,
        taskVolume: 300
      }, {
        id: '5',
        locale: 'zh-CN',
        difficulty: 'Medium',
        promptGenMin: 3.5,
        reviewMin: 1.5,
        rejectionRate: 5,
        hourlyRate: 57,
        taskVolume: 300
      }, {
        id: '6',
        locale: 'zh-CN',
        difficulty: 'Hard',
        promptGenMin: 5,
        reviewMin: 2,
        rejectionRate: 5,
        hourlyRate: 60,
        taskVolume: 300
      }, {
        id: '7',
        locale: 'es-US',
        difficulty: 'Easy',
        promptGenMin: 2,
        reviewMin: 1,
        rejectionRate: 5,
        hourlyRate: 58,
        taskVolume: 300
      }, {
        id: '8',
        locale: 'es-US',
        difficulty: 'Medium',
        promptGenMin: 3.5,
        reviewMin: 1.5,
        rejectionRate: 5,
        hourlyRate: 60,
        taskVolume: 300
      }, {
        id: '9',
        locale: 'es-US',
        difficulty: 'Hard',
        promptGenMin: 5,
        reviewMin: 2,
        rejectionRate: 5,
        hourlyRate: 63,
        taskVolume: 300
      }, {
        id: '10',
        locale: 'es-ES',
        difficulty: 'Easy',
        promptGenMin: 2,
        reviewMin: 1,
        rejectionRate: 5,
        hourlyRate: 56,
        taskVolume: 300
      }, {
        id: '11',
        locale: 'es-ES',
        difficulty: 'Medium',
        promptGenMin: 3.5,
        reviewMin: 1.5,
        rejectionRate: 5,
        hourlyRate: 59,
        taskVolume: 300
      }, {
        id: '12',
        locale: 'es-MX',
        difficulty: 'Hard',
        promptGenMin: 5,
        reviewMin: 2,
        rejectionRate: 5,
        hourlyRate: 62,
        taskVolume: 300
      }, {
        id: '13',
        locale: 'es-CL',
        difficulty: 'Easy',
        promptGenMin: 2,
        reviewMin: 1,
        rejectionRate: 5,
        hourlyRate: 57,
        taskVolume: 300
      }, {
        id: '14',
        locale: 'zh-US',
        difficulty: 'Medium',
        promptGenMin: 3.5,
        reviewMin: 1.5,
        rejectionRate: 5,
        hourlyRate: 61,
        taskVolume: 300
      }]
    }, {
      id: 'forward-deployed',
      name: 'Forward Deployed Engineers',
      type: 'resource',
      expanded: true,
      items: [{
        id: '1',
        locale: 'en-US',
        difficulty: 'Easy',
        promptGenMin: 3,
        reviewMin: 2,
        rejectionRate: 5,
        hourlyRate: 50,
        taskVolume: 20
      }, {
        id: '2',
        locale: 'en-US',
        difficulty: 'Hard',
        promptGenMin: 4,
        reviewMin: 2,
        rejectionRate: 5,
        hourlyRate: 55,
        taskVolume: 20
      }, {
        id: '3',
        locale: 'zh-CN',
        difficulty: 'Easy',
        promptGenMin: 3,
        reviewMin: 2,
        rejectionRate: 5,
        hourlyRate: 65,
        taskVolume: 20
      }, {
        id: '4',
        locale: 'zh-CN',
        difficulty: 'Hard',
        promptGenMin: 4,
        reviewMin: 2,
        rejectionRate: 5,
        hourlyRate: 50,
        taskVolume: 20
      }, {
        id: '5',
        locale: 'es-US',
        difficulty: 'Easy',
        promptGenMin: 3,
        reviewMin: 2,
        rejectionRate: 5,
        hourlyRate: 68,
        taskVolume: 20
      }, {
        id: '6',
        locale: 'es-US',
        difficulty: 'Hard',
        promptGenMin: 4,
        reviewMin: 2,
        rejectionRate: 5,
        hourlyRate: 53,
        taskVolume: 20
      }, {
        id: '7',
        locale: 'es-ES',
        difficulty: 'Easy',
        promptGenMin: 3,
        reviewMin: 2,
        rejectionRate: 5,
        hourlyRate: 66,
        taskVolume: 20
      }, {
        id: '8',
        locale: 'es-MX',
        difficulty: 'Hard',
        promptGenMin: 4,
        reviewMin: 2,
        rejectionRate: 5,
        hourlyRate: 52,
        taskVolume: 20
      }, {
        id: '9',
        locale: 'es-CL',
        difficulty: 'Easy',
        promptGenMin: 3,
        reviewMin: 2,
        rejectionRate: 5,
        hourlyRate: 67,
        taskVolume: 20
      }, {
        id: '10',
        locale: 'zh-US',
        difficulty: 'Hard',
        promptGenMin: 4,
        reviewMin: 2,
        rejectionRate: 5,
        hourlyRate: 54,
        taskVolume: 20
      }]
    }, {
      id: 'recurring-saas-fee',
      name: 'Recurring SaaS Fee',
      type: 'recurring-saas-fee',
      expanded: true,
      items: [{
        id: '1',
        feeType: 'Recurring SaaS Fee',
        productName: 'Recurring SaaS (per month)',
        unit: 'month',
        quantity: 1,
        ratePerUnit: 10000,
        suggestedPrice: 10000,
        quotePrice: 10000,
        durationMonths: 0
      }] as PlatformFeeItem[]
    }],
    'full-scale-rollout': [{
      id: 'expert-network',
      name: 'Expert Network',
      type: 'resource',
      expanded: true,
      items: [{
        id: '1',
        locale: 'en-US',
        difficulty: 'Easy',
        promptGenMin: 2,
        reviewMin: 1,
        rejectionRate: 5,
        hourlyRate: 60,
        taskVolume: 300
      }, {
        id: '2',
        locale: 'en-US',
        difficulty: 'Medium',
        promptGenMin: 3.5,
        reviewMin: 1.5,
        rejectionRate: 5,
        hourlyRate: 62,
        taskVolume: 300
      }, {
        id: '3',
        locale: 'en-US',
        difficulty: 'Hard',
        promptGenMin: 5,
        reviewMin: 2,
        rejectionRate: 5,
        hourlyRate: 65,
        taskVolume: 300
      }, {
        id: '4',
        locale: 'zh-CN',
        difficulty: 'Easy',
        promptGenMin: 2,
        reviewMin: 1,
        rejectionRate: 5,
        hourlyRate: 55,
        taskVolume: 300
      }, {
        id: '5',
        locale: 'zh-CN',
        difficulty: 'Medium',
        promptGenMin: 3.5,
        reviewMin: 1.5,
        rejectionRate: 5,
        hourlyRate: 57,
        taskVolume: 300
      }, {
        id: '6',
        locale: 'zh-CN',
        difficulty: 'Hard',
        promptGenMin: 5,
        reviewMin: 2,
        rejectionRate: 5,
        hourlyRate: 60,
        taskVolume: 300
      }, {
        id: '7',
        locale: 'es-US',
        difficulty: 'Easy',
        promptGenMin: 2,
        reviewMin: 1,
        rejectionRate: 5,
        hourlyRate: 58,
        taskVolume: 300
      }, {
        id: '8',
        locale: 'es-US',
        difficulty: 'Medium',
        promptGenMin: 3.5,
        reviewMin: 1.5,
        rejectionRate: 5,
        hourlyRate: 60,
        taskVolume: 300
      }, {
        id: '9',
        locale: 'es-US',
        difficulty: 'Hard',
        promptGenMin: 5,
        reviewMin: 2,
        rejectionRate: 5,
        hourlyRate: 63,
        taskVolume: 300
      }, {
        id: '10',
        locale: 'es-ES',
        difficulty: 'Easy',
        promptGenMin: 2,
        reviewMin: 1,
        rejectionRate: 5,
        hourlyRate: 56,
        taskVolume: 300
      }, {
        id: '11',
        locale: 'es-ES',
        difficulty: 'Medium',
        promptGenMin: 3.5,
        reviewMin: 1.5,
        rejectionRate: 5,
        hourlyRate: 59,
        taskVolume: 300
      }, {
        id: '12',
        locale: 'es-MX',
        difficulty: 'Hard',
        promptGenMin: 5,
        reviewMin: 2,
        rejectionRate: 5,
        hourlyRate: 62,
        taskVolume: 300
      }, {
        id: '13',
        locale: 'es-CL',
        difficulty: 'Easy',
        promptGenMin: 2,
        reviewMin: 1,
        rejectionRate: 5,
        hourlyRate: 57,
        taskVolume: 300
      }, {
        id: '14',
        locale: 'zh-US',
        difficulty: 'Medium',
        promptGenMin: 3.5,
        reviewMin: 1.5,
        rejectionRate: 5,
        hourlyRate: 61,
        taskVolume: 300
      }]
    }, {
      id: 'forward-deployed',
      name: 'Forward Deployed Engineers',
      type: 'resource',
      expanded: true,
      items: [{
        id: '1',
        locale: 'en-US',
        difficulty: 'Easy',
        promptGenMin: 3,
        reviewMin: 2,
        rejectionRate: 5,
        hourlyRate: 50,
        taskVolume: 20
      }, {
        id: '2',
        locale: 'en-US',
        difficulty: 'Hard',
        promptGenMin: 4,
        reviewMin: 2,
        rejectionRate: 5,
        hourlyRate: 55,
        taskVolume: 20
      }, {
        id: '3',
        locale: 'zh-CN',
        difficulty: 'Easy',
        promptGenMin: 3,
        reviewMin: 2,
        rejectionRate: 5,
        hourlyRate: 65,
        taskVolume: 20
      }, {
        id: '4',
        locale: 'zh-CN',
        difficulty: 'Hard',
        promptGenMin: 4,
        reviewMin: 2,
        rejectionRate: 5,
        hourlyRate: 50,
        taskVolume: 20
      }, {
        id: '5',
        locale: 'es-US',
        difficulty: 'Easy',
        promptGenMin: 3,
        reviewMin: 2,
        rejectionRate: 5,
        hourlyRate: 68,
        taskVolume: 20
      }, {
        id: '6',
        locale: 'es-US',
        difficulty: 'Hard',
        promptGenMin: 4,
        reviewMin: 2,
        rejectionRate: 5,
        hourlyRate: 53,
        taskVolume: 20
      }, {
        id: '7',
        locale: 'es-ES',
        difficulty: 'Easy',
        promptGenMin: 3,
        reviewMin: 2,
        rejectionRate: 5,
        hourlyRate: 66,
        taskVolume: 20
      }, {
        id: '8',
        locale: 'es-MX',
        difficulty: 'Hard',
        promptGenMin: 4,
        reviewMin: 2,
        rejectionRate: 5,
        hourlyRate: 52,
        taskVolume: 20
      }, {
        id: '9',
        locale: 'es-CL',
        difficulty: 'Easy',
        promptGenMin: 3,
        reviewMin: 2,
        rejectionRate: 5,
        hourlyRate: 67,
        taskVolume: 20
      }, {
        id: '10',
        locale: 'zh-US',
        difficulty: 'Hard',
        promptGenMin: 4,
        reviewMin: 2,
        rejectionRate: 5,
        hourlyRate: 54,
        taskVolume: 20
      }]
    }, {
      id: 'recurring-saas-fee',
      name: 'Recurring SaaS Fee',
      type: 'recurring-saas-fee',
      expanded: true,
      items: [{
        id: '1',
        feeType: 'Recurring SaaS Fee',
        productName: 'Recurring SaaS (per month)',
        unit: 'month',
        quantity: 1,
        ratePerUnit: 10000,
        suggestedPrice: 10000,
        quotePrice: 10000,
        durationMonths: 0
      }] as PlatformFeeItem[]
    }]
  });
  // Get custom milestones from localStorage if available
  const [customMilestones, setCustomMilestones] = useState(() => {
    try {
      const stored = localStorage.getItem('customMilestones');
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });
  // Combine default and custom milestones
  const allMilestones = [...milestones, ...customMilestones.map((cm: any) => ({
    id: cm.id,
    name: cm.name,
    description: cm.description || ''
  }))];
  // Compute available milestones (ones that haven't been selected yet)
  const availableMilestones = allMilestones.filter(milestone => !selectedMilestones.includes(milestone.id));
  const [showAddMilestoneDropdown, setShowAddMilestoneDropdown] = useState(false);
  // State for custom tab creation modal
  const [showCustomTabModal, setShowCustomTabModal] = useState(false);
  const [customTabName, setCustomTabName] = useState('');
  // Add drag and drop sensors
  const sensors = useSensors(useSensor(PointerSensor), useSensor(KeyboardSensor, {
    coordinateGetter: sortableKeyboardCoordinates
  }));
  const handleDragEnd = (event: DragEndEvent) => {
    const {
      active,
      over
    } = event;
    if (over && active.id !== over.id) {
      setSelectedMilestones(items => {
        const oldIndex = items.indexOf(active.id as string);
        const newIndex = items.indexOf(over.id as string);
        return arrayMove(items, oldIndex, newIndex);
      });
    }
  };
  const handleAddMilestone = (milestoneId: string) => {
    setSelectedMilestones([...selectedMilestones, milestoneId]);
    setActiveTab(milestoneId);
    if (!costData[milestoneId]) {
      setCostData({
        ...costData,
        [milestoneId]: [{
          id: 'expert-network',
          name: 'Expert Network',
          type: 'resource',
          expanded: true,
          items: []
        }, {
          id: 'forward-deployed',
          name: 'Forward Deployed Engineers',
          type: 'resource',
          expanded: true,
          items: []
        }, {
          id: 'platform-fee',
          name: 'Platform Fee',
          type: 'platform-fee',
          expanded: true,
          items: [{
            id: '1',
            feeType: 'Platform Fee',
            productName: 'Platform Fee',
            unit: 'GB',
            quantity: 1,
            ratePerUnit: 0.5,
            suggestedPrice: 100000,
            durationMonths: 12
          }] as PlatformFeeItem[]
        }, {
          id: 'recurring-saas-fee',
          name: 'Recurring SaaS Fee',
          type: 'recurring-saas-fee',
          expanded: true,
          items: [{
            id: '1',
            feeType: 'Recurring SaaS Fee',
            productName: 'Recurring SaaS (per month)',
            unit: 'month',
            quantity: 1,
            ratePerUnit: 150,
            suggestedPrice: 150,
            quotePrice: 150,
            durationMonths: 0
          }] as PlatformFeeItem[]
        }]
      });
    }
    setShowAddMilestoneDropdown(false);
  };
  // Handle creating a custom tab
  const handleCreateCustomTab = () => {
    if (customTabName.trim()) {
      const newId = `custom-milestone-${Date.now()}`;
      const newMilestone = {
        id: newId,
        name: customTabName.trim(),
        description: ''
      };
      // Save to localStorage
      const updatedCustomMilestones = [...customMilestones, newMilestone];
      setCustomMilestones(updatedCustomMilestones);
      localStorage.setItem('customMilestones', JSON.stringify(updatedCustomMilestones));
      // Add the new milestone as a tab
      handleAddMilestone(newId);
      // Reset and close modal
      setCustomTabName('');
      setShowCustomTabModal(false);
    }
  };
  const handleRemoveTab = (milestoneId: string) => {
    const newSelectedMilestones = selectedMilestones.filter(id => id !== milestoneId);
    setSelectedMilestones(newSelectedMilestones);
    if (activeTab === milestoneId && newSelectedMilestones.length > 0) {
      setActiveTab(newSelectedMilestones[0]);
    }
  };
  const toggleSection = (milestoneId: string, sectionId: string) => {
    setCostData(prev => ({
      ...prev,
      [milestoneId]: prev[milestoneId].map(section => section.id === sectionId ? {
        ...section,
        expanded: !section.expanded
      } : section)
    }));
  };
  const handleAddPlatformFeeSection = (milestoneId: string) => {
    const newSection: ResourceSection = {
      id: `platform-fee-${Date.now()}`,
      name: 'Platform Fee',
      type: 'platform-fee',
      expanded: true,
      items: [{
        id: '1',
        feeType: 'Platform Fee',
        productName: 'Platform Fee',
        unit: 'GB',
        quantity: 1,
        ratePerUnit: 0.5,
        suggestedPrice: 100000,
        durationMonths: 12
      }] as PlatformFeeItem[]
    };
    setCostData(prev => ({
      ...prev,
      [milestoneId]: [...prev[milestoneId], newSection]
    }));
  };
  const handleDeleteSection = (milestoneId: string, sectionId: string) => {
    setCostData(prev => ({
      ...prev,
      [milestoneId]: prev[milestoneId].filter(s => s.id !== sectionId)
    }));
  };
  const handleAddRow = (milestoneId: string, sectionId: string) => {
    setCostData(prev => {
      const currentSections = prev[milestoneId] || [];
      const sectionExists = currentSections.some(s => s.id === sectionId);
      
      // Create new item with empty values
      let newItem: PlatformFeeItem | CostItem;
      if (sectionId === 'platform-fee' || sectionId === 'recurring-saas-fee') {
        newItem = {
          id: Date.now().toString(),
          feeType: '',
          productName: '',
          unit: '',
          quantity: 0,
          ratePerUnit: 0,
          suggestedPrice: 0,
          quotePrice: 0,
          durationMonths: 0
        } as PlatformFeeItem;
      } else {
        // For resource items (FDE, Expert Network, etc.)
        newItem = {
          id: Date.now().toString(),
          locale: '',
          difficulty: '',
          promptGenMin: 3.5, // Default to Medium (5 min total)
          reviewMin: 1.5,
          rejectionRate: 0,
          hourlyRate: 0,
          taskVolume: 0
        } as CostItem;
      }
      
      // If section doesn't exist (e.g., platform-fee was removed), create it with the new item
      if (!sectionExists && (sectionId === 'platform-fee' || sectionId === 'recurring-saas-fee')) {
        const newSection: ResourceSection = {
          id: sectionId,
          name: sectionId === 'platform-fee' ? 'Platform Fee' : 'Recurring SaaS Fee',
          type: sectionId === 'platform-fee' ? 'platform-fee' : 'recurring-saas-fee',
          expanded: true,
          items: [newItem] as PlatformFeeItem[]
        };
        return {
          ...prev,
          [milestoneId]: [...currentSections, newSection]
        };
      }
      
      // Update existing section by adding the new item
      return {
        ...prev,
        [milestoneId]: prev[milestoneId].map(section => {
          if (section.id !== sectionId) return section;
          return {
            ...section,
            items: [...section.items, newItem]
          };
        })
      };
    });
  };
  const updateCostItem = (milestoneId: string, sectionId: string, itemId: string, field: string, value: string | number) => {
    setCostData(prev => ({
      ...prev,
      [milestoneId]: prev[milestoneId].map(section => section.id === sectionId ? {
        ...section,
        items: section.items.map(item => {
          if (item.id !== itemId) return item;
          // If difficulty is being updated, auto-update AHT
          if (field === 'difficulty' && typeof value === 'string' && value) {
            const aht = getAHTByDifficulty(value);
            return {
              ...item,
              [field]: value,
              promptGenMin: aht.promptGenMin,
              reviewMin: aht.reviewMin
            };
          }
          return {
            ...item,
            [field]: value
          };
        })
      } : section)
    }));
  };
  const updateTotalMinutes = (milestoneId: string, sectionId: string, itemId: string, totalMinutes: number) => {
    setCostData(prev => ({
      ...prev,
      [milestoneId]: prev[milestoneId].map(section => {
        if (section.id !== sectionId) return section;
        const item = section.items.find(i => i.id === itemId) as CostItem;
        if (!item) return section;
        const currentTotal = item.promptGenMin + item.reviewMin;
        // Maintain the ratio between promptGenMin and reviewMin
        let newPromptGenMin = item.promptGenMin;
        let newReviewMin = item.reviewMin;
        if (currentTotal > 0) {
          const ratio = item.promptGenMin / currentTotal;
          newPromptGenMin = Math.round(totalMinutes * ratio * 10) / 10; // Round to 1 decimal
          newReviewMin = Math.round((totalMinutes - newPromptGenMin) * 10) / 10;
          // Ensure at least 0.1 for each if total is positive
          if (totalMinutes > 0 && newPromptGenMin < 0.1) {
            newPromptGenMin = 0.1;
            newReviewMin = Math.max(0.1, totalMinutes - newPromptGenMin);
          }
          if (totalMinutes > 0 && newReviewMin < 0.1) {
            newReviewMin = 0.1;
            newPromptGenMin = Math.max(0.1, totalMinutes - newReviewMin);
          }
        } else {
          // Default split: 2/3 for promptGen, 1/3 for review
          newPromptGenMin = Math.round(totalMinutes * 0.67 * 10) / 10;
          newReviewMin = Math.round((totalMinutes - newPromptGenMin) * 10) / 10;
        }
        return {
          ...section,
          items: section.items.map(i => i.id === itemId ? {
            ...i,
            promptGenMin: newPromptGenMin,
            reviewMin: newReviewMin
          } : i)
        };
      })
    }));
  };
  const deleteRow = (milestoneId: string, sectionId: string, itemId: string) => {
    setCostData(prev => ({
      ...prev,
      [milestoneId]: prev[milestoneId].map(section => section.id === sectionId ? {
        ...section,
        items: section.items.filter(item => item.id !== itemId)
      } : section)
    }));
  };
  // Helper function to get AHT (Average Handling Time) based on difficulty
  const getAHTByDifficulty = (difficulty: string): { promptGenMin: number; reviewMin: number } => {
    switch (difficulty) {
      case 'Easy':
        return { promptGenMin: 2, reviewMin: 1 }; // Total: 3 min
      case 'Medium':
        return { promptGenMin: 3.5, reviewMin: 1.5 }; // Total: 5 min
      case 'Hard':
        return { promptGenMin: 5, reviewMin: 2 }; // Total: 7 min
      default:
        return { promptGenMin: 3.5, reviewMin: 1.5 }; // Default: 5 min (Medium)
    }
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
  // Calculate estimated revenue for a section (for display purposes)
  const calculateSectionRevenue = (milestoneId: string, sectionId: string) => {
    const section = costData[milestoneId]?.find(s => s.id === sectionId);
    if (!section) return 0;
    if (section.type === 'platform-fee' || section.type === 'recurring-saas-fee') {
      return (section.items as PlatformFeeItem[]).reduce((sum, item) => {
        const suggestedRate = item.suggestedPrice ?? item.ratePerUnit;
        const quoteRate = item.quotePrice ?? suggestedRate;
        // Platform fee / Recurring SaaS fee revenue = quote rate per unit * quantity (months for SaaS)
        const estRevenue = quoteRate * item.quantity;
        return sum + estRevenue;
      }, 0);
    } else if (sectionId === 'forward-deployed') {
      // For FDE, calculate revenue based on Quantity × Quote Price (per unit)
      // Formula: Est Revenue = Quantity × Quote Price
      const fdeItems = section.items as CostItem[];
      if (fdeItems.length === 0) return 0;
      const quantity = fdeItems[0]?.taskVolume ?? 0;
      const quotePricePerUnit = fdeItems[0]?.quotePrice ?? 400; // Default to $400 per unit
      const estRevenue = quantity * quotePricePerUnit;
      return estRevenue;
    } else {
      // For other resource sections, calculate based on task count
      return (section.items as CostItem[]).reduce((sum, item) => {
        // Tasks mode: Quote Price (per task) × Task Count
        const costPerTask = calculateCostPerTask(item);
        const suggestedRate = costPerTask * 1.4;
        const quoteRate = item.quotePrice ?? suggestedRate;
        const estRevenue = quoteRate * item.taskVolume;
        return sum + estRevenue;
      }, 0);
    }
  };
  const calculateMilestoneTotal = (milestoneId: string) => {
    const sections = costData[milestoneId] || [];
    return sections.reduce((sum, section) => {
      return sum + calculateSectionTotal(milestoneId, section.id);
    }, 0);
  };
  const calculateGrandTotal = () => {
    return selectedMilestones.reduce((sum, milestoneId) => {
      return sum + calculateMilestoneTotal(milestoneId);
    }, 0);
  };
  // Calculate estimated revenue for all milestones
  const calculateMilestoneRevenue = (milestoneId: string) => {
    const sections = costData[milestoneId] || [];
    // Check if forward-deployed exists - if so, platform-fee is merged with it
    const hasForwardDeployed = sections.some(s => s.id === 'forward-deployed');
    return sections.reduce((sum, section) => {
      // Skip platform-fee section if forward-deployed exists (to avoid double-counting)
      // recurring-saas-fee is always included separately
      if (section.id === 'platform-fee' && hasForwardDeployed) {
        return sum;
      }
      return sum + calculateSectionRevenue(milestoneId, section.id);
    }, 0);
  };
  const calculateGrandRevenue = () => {
    return selectedMilestones.reduce((sum, milestoneId) => {
      return sum + calculateMilestoneRevenue(milestoneId);
    }, 0);
  };
  // Get approval level based on discount percentage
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
  const activeMilestone = allMilestones.find(m => m.id === activeTab);
  const activeMilestoneIndex = selectedMilestones.indexOf(activeTab);
  // Initialize FDE quotePrice to $400 per unit if not set (only once on mount)
  useEffect(() => {
    setCostData(prev => {
      let hasChanges = false;
      const updated: Record<string, ResourceSection[]> = {};
      
      Object.keys(prev).forEach(milestoneId => {
        updated[milestoneId] = prev[milestoneId].map(section => {
          if (section.id === 'forward-deployed' && section.items.length > 0) {
            const fdeItems = section.items as CostItem[];
            const hasUninitialized = fdeItems.some(item => !item.quotePrice || item.quotePrice === 0);
            if (hasUninitialized) {
              hasChanges = true;
              return {
                ...section,
                items: fdeItems.map(item => {
                  // Quote Price should always be $400 per unit (per hour), regardless of quantity
                  if (!item.quotePrice || item.quotePrice === 0) {
                    return { ...item, quotePrice: 400 };
                  }
                  return item;
                })
              };
            }
          }
          return section;
        });
      });
      
      return hasChanges ? updated : prev;
    });
  }, []); // Only run once on mount
  
  // Save data to localStorage when it changes
  useEffect(() => {
    localStorage.setItem('volumeAndPricingData', JSON.stringify(costData));
  }, [costData]);
  const handleNext = () => {
    // Preserve URL parameters when navigating to pricing review
    const currentParams = new URLSearchParams(window.location.search);
    navigate(`/pricing-review?${currentParams.toString()}`);
  };
  const updateDefaultTaskVolume = (milestoneId: string, sectionId: string, volume: number) => {
    setDefaultTaskVolumes(prev => ({
      ...prev,
      [milestoneId]: {
        ...prev[milestoneId],
        [sectionId]: volume
      }
    }));
    setCostData(prev => ({
      ...prev,
      [milestoneId]: prev[milestoneId].map(section => section.id === sectionId && section.type === 'resource' ? {
        ...section,
        items: (section.items as CostItem[]).map(item => ({
          ...item,
          taskVolume: volume
        }))
      } : section)
    }));
  };
  return <div className="min-h-screen bg-white">
      {/* Breadcrumb */}
      <div className="border-b border-gray-200 px-8 py-4">
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <Link to="/" className="hover:text-gray-900">
            Invisible
          </Link>
          <ArrowRight size={14} />
          <Link to="/configure" className="hover:text-gray-900">
            Configure
          </Link>
          <ArrowRight size={14} />
          <span className="font-medium text-gray-900">Volume & Pricing</span>
        </div>
      </div>
      {/* Header */}
      <div className="border-b border-gray-200 px-8 py-8">
        <div className="flex items-start justify-between mb-8">
          <div>
            <h1 className="text-4xl font-semibold mb-2">Pricing Calculator</h1>
            <p className="text-gray-600 text-lg">
              Configure your custom automation solution
            </p>
          </div>
          <div className="flex items-center gap-2 bg-gray-100 rounded-lg p-1">
            <button className="px-4 py-2 bg-white rounded-md text-sm font-medium shadow-sm">
              Sales
            </button>
            <button className="px-4 py-2 text-sm font-medium text-gray-600 hover:text-gray-900">
              Client
            </button>
          </div>
        </div>
        {/* Milestone Tabs with Drag and Drop */}
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <div className="flex gap-2 overflow-x-auto">
            <SortableContext items={selectedMilestones} strategy={horizontalListSortingStrategy}>
              {selectedMilestones.map((milestoneId, index) => {
              const milestone = allMilestones.find(m => m.id === milestoneId);
              if (!milestone) return null;
              return <SortableTab key={milestoneId} milestoneId={milestoneId} milestone={milestone} index={index} isActive={activeTab === milestoneId} onSelect={() => setActiveTab(milestoneId)} onRemove={() => handleRemoveTab(milestoneId)} canRemove={selectedMilestones.length > 1} />;
            })}
            </SortableContext>
            {/* Add Milestone Button with Dropdown */}
            <div className="relative">
              <button onClick={() => setShowCustomTabModal(true)} className="flex items-center gap-1 px-4 py-2.5 text-sm font-medium text-gray-500 hover:text-gray-700 whitespace-nowrap">
                <Plus size={16} />
                <span>Add Milestone</span>
              </button>
            </div>
          </div>
        </DndContext>
      </div>
      {/* Main Content */}
      <div className="px-8 py-6">
        {activeMilestone && <div className="space-y-4">
            {/* Render all sections for the active milestone */}
            {costData[activeTab]?.map((section, sectionIndex) => {
          // Skip platform-fee and recurring-saas-fee sections as they will be merged with forward-deployed
          if (section.id === 'platform-fee' || section.id === 'recurring-saas-fee') return null;
          // Special handling for forward-deployed: merge with platform-fee and recurring-saas-fee
          if (section.id === 'forward-deployed') {
            const platformFeeSection = costData[activeTab]?.find(s => s.id === 'platform-fee');
            const recurringSaaSFeeSection = costData[activeTab]?.find(s => s.id === 'recurring-saas-fee');
            const fdeItems = section.items as CostItem[];
            const platformFeeItems = platformFeeSection ? platformFeeSection.items as PlatformFeeItem[] : [];
            const recurringSaaSFeeItems = recurringSaaSFeeSection ? recurringSaaSFeeSection.items as PlatformFeeItem[] : [];
            // Calculate total items: 1 for aggregated FDE + platform fee items + recurring SaaS fee items
            const totalItems = (fdeItems.length > 0 ? 1 : 0) + platformFeeItems.length + recurringSaaSFeeItems.length;
            // Calculate section total as sum of estimated revenues
            const sectionTotal = calculateSectionRevenue(activeTab, section.id) + 
              (platformFeeSection ? calculateSectionRevenue(activeTab, platformFeeSection.id) : 0) +
              (recurringSaaSFeeSection ? calculateSectionRevenue(activeTab, recurringSaaSFeeSection.id) : 0);
            return <div key={section.id} className="border border-gray-200 rounded-lg overflow-hidden">
                    <div className="bg-gray-50 px-4 py-3 flex items-center justify-between">
                      <div className="flex items-center gap-2 flex-1 cursor-pointer hover:bg-gray-100 -mx-4 px-4 py-3" onClick={() => toggleSection(activeTab, section.id)}>
                        {section.expanded ? <ChevronDown size={20} /> : <ChevronRight size={20} />}
                        <h3 className="text-lg font-semibold">
                          Products and Services
                        </h3>
                        <span className="text-sm text-gray-500">
                          ({totalItems} {totalItems === 1 ? 'item' : 'items'})
                        </span>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className="text-lg font-semibold">
                          ${sectionTotal.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </span>
                      </div>
                    </div>
                    {section.expanded && <div>
                        <table className="w-full">
                          <thead className="bg-gray-50">
                            <tr>
                              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                <div className="flex items-center gap-1">
                                  Product Name
                                  <div className="relative group">
                                    <Info size={14} className="text-gray-400 cursor-help" />
                                    <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 bg-gray-900 text-white text-xs rounded-lg shadow-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 max-w-md whitespace-normal">
                                      Name of the product or service
                                      <div className="absolute top-full left-1/2 transform -translate-x-1/2 -mt-1">
                                        <div className="border-4 border-transparent border-t-gray-900"></div>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </th>
                              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                <div className="flex items-center gap-1">
                                  Quantity
                                  <div className="relative group">
                                    <Info size={14} className="text-gray-400 cursor-help" />
                                    <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 bg-gray-900 text-white text-xs rounded-lg shadow-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 max-w-md whitespace-normal">
                                      Number of hours (FDE), units (Platform Fee), or months (Recurring SaaS Fee)
                                      <div className="absolute top-full left-1/2 transform -translate-x-1/2 -mt-1">
                                        <div className="border-4 border-transparent border-t-gray-900"></div>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </th>
                              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                <div className="flex items-center gap-1">
                                  Suggested Price ($)
                                  <div className="relative group">
                                    <Info size={14} className="text-gray-400 cursor-help" />
                                    <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 bg-gray-900 text-white text-xs rounded-lg shadow-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 max-w-md whitespace-normal">
                                      Recommended price for this item
                                      <div className="absolute top-full left-1/2 transform -translate-x-1/2 -mt-1">
                                        <div className="border-4 border-transparent border-t-gray-900"></div>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </th>
                              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                <div className="flex items-center gap-1">
                                  Quote Price ($)
                                  <div className="relative group">
                                    <Info size={14} className="text-gray-400 cursor-help" />
                                    <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 bg-gray-900 text-white text-xs rounded-lg shadow-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 max-w-md whitespace-normal">
                                      Final quoted price (can be adjusted)
                                      <div className="absolute top-full left-1/2 transform -translate-x-1/2 -mt-1">
                                        <div className="border-4 border-transparent border-t-gray-900"></div>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </th>
                              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                <div className="flex items-center gap-1">
                                  Discount %
                                  <div className="relative group">
                                    <Info size={14} className="text-gray-400 cursor-help" />
                                    <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 bg-gray-900 text-white text-xs rounded-lg shadow-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 max-w-md whitespace-normal">
                                      Discount = (Suggested Price - Quote Price) / Suggested Price × 100
                                      <div className="absolute top-full left-1/2 transform -translate-x-1/2 -mt-1">
                                        <div className="border-4 border-transparent border-t-gray-900"></div>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </th>
                              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                <div className="flex items-center gap-1">
                                  Approval
                                  <div className="relative group">
                                    <Info size={14} className="text-gray-400 cursor-help" />
                                    <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 bg-gray-900 text-white text-xs rounded-lg shadow-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 max-w-md whitespace-normal">
                                      Approval required based on discount: None (0%), Manager (1-14%), VP of Sales (15-29%), CEO (30%+)
                                      <div className="absolute top-full left-1/2 transform -translate-x-1/2 -mt-1">
                                        <div className="border-4 border-transparent border-t-gray-900"></div>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </th>
                              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                <div className="flex items-center gap-1">
                                  Est Revenue ($)
                                  <div className="relative group">
                                    <Info size={14} className="text-gray-400 cursor-help" />
                                    <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 bg-gray-900 text-white text-xs rounded-lg shadow-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 max-w-md whitespace-normal">
                                      Estimated Revenue = Quote Price × Quantity
                                      <div className="absolute top-full left-1/2 transform -translate-x-1/2 -mt-1">
                                        <div className="border-4 border-transparent border-t-gray-900"></div>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </th>
                              <th className="px-4 py-3"></th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-200">
                            {/* FDE Row - Aggregate */}
                            {fdeItems.length > 0 && (() => {
                      // Get quantity (hours) - use taskVolume to store hours, default to 0
                      const quantity = fdeItems.length > 0 ? (fdeItems[0]?.taskVolume ?? 0) : 0;
                      // Suggested price is fixed at $400 per unit (per hour)
                      const suggestedPrice = 400;
                      // Quote price is stored as per-unit price (per hour), defaults to $400
                      const currentQuotePrice = fdeItems[0]?.quotePrice;
                      const quotePricePerUnit = (currentQuotePrice && currentQuotePrice > 0) 
                        ? currentQuotePrice 
                        : 400; // Default to $400 per unit
                      // Est Revenue = Quantity × Quote Price (per unit)
                      // Formula: Est Revenue = Quantity × Quote Price
                      const estRevenue = quantity * quotePricePerUnit;
                      // Calculate discount: compare per-unit prices
                      // Discount = (Suggested Price per unit - Quote Price per unit) / Suggested Price per unit × 100
                      let discount = 0;
                      if (suggestedPrice > 0) {
                        if (Math.abs(suggestedPrice - quotePricePerUnit) < 0.01) {
                          // Prices are effectively equal (within rounding tolerance)
                          discount = 0;
                        } else {
                          discount = (suggestedPrice - quotePricePerUnit) / suggestedPrice * 100;
                        }
                      }
                      const approval = getApprovalLevel(Math.max(0, discount));
                      return <tr className="hover:bg-gray-50">
                                    <td className="px-4 py-3">
                                      <span className="text-sm text-gray-900">FDEs (per hour)</span>
                                    </td>
                                    <td className="px-4 py-3">
                                      <input type="number" value={quantity} onChange={e => {
                            const newHours = parseInt(e.target.value) || 0;
                            // Quantity change should NOT affect quote price (per unit)
                            // Only update the quantity (hours), quote price per unit stays the same
                            fdeItems.forEach(item => {
                              updateCostItem(activeTab, section.id, item.id, 'taskVolume', newHours);
                              // If quote price is not set, default to $400 per unit
                              if (!item.quotePrice || item.quotePrice === 0) {
                                updateCostItem(activeTab, section.id, item.id, 'quotePrice', 400);
                              }
                              // Otherwise, keep quote price per unit unchanged
                            });
                          }} className="w-24 px-2 py-1 border border-gray-300 rounded-md text-sm" />
                                    </td>
                                    <td className="px-4 py-3 text-sm">
                                      <span 
                                        onClick={() => {
                                          // Set quote price per unit to $400 (same as suggested price)
                                          fdeItems.forEach(item => {
                                            updateCostItem(activeTab, section.id, item.id, 'quotePrice', 400);
                                          });
                                        }} 
                                        className="cursor-pointer hover:text-blue-600 hover:underline"
                                        title="Click to set Quote Price to Suggested Price ($400 per unit)"
                                      >
                                        ${suggestedPrice.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                      </span>
                                    </td>
                                    <td className="px-4 py-3">
                                      <input type="text" value={formatNumberInput(quotePricePerUnit)} onChange={e => {
                            const qp = parseNumberInput(e.target.value);
                            // Quote Price is stored as per-unit price (per hour)
                            fdeItems.forEach(item => {
                              updateCostItem(activeTab, section.id, item.id, 'quotePrice', qp);
                            });
                          }} className="w-24 px-2 py-1 border border-gray-300 rounded-md text-sm" />
                                    </td>
                                    <td className="px-4 py-3 text-sm">
                                      {discount.toFixed(1)}%
                                    </td>
                                    <td className="px-4 py-3">
                                      <span className={`px-2 py-1 rounded text-xs font-medium ${approval.color}`}>
                                        {approval.level}
                                      </span>
                                    </td>
                                    <td className="px-4 py-3 text-sm font-medium">
                                      ${estRevenue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                    </td>
                                    <td className="px-4 py-3">
                                      <button 
                                        type="button"
                                        onClick={(e) => {
                                          e.preventDefault();
                                          e.stopPropagation();
                                          // Delete all FDE items (delete the entire row) in a single state update
                                          if (fdeItems.length > 0) {
                                            setCostData(prev => ({
                                              ...prev,
                                              [activeTab]: prev[activeTab].map(section => 
                                                section.id === 'forward-deployed' 
                                                  ? { ...section, items: [] }
                                                  : section
                                              )
                                            }));
                                          }
                                        }} 
                                        className="text-gray-400 hover:text-red-600 transition-colors"
                                      >
                                        <X size={16} />
                                      </button>
                                    </td>
                                  </tr>;
                    })()}
                            {/* Recurring SaaS Fee Rows */}
                            {recurringSaaSFeeItems.map((item, index) => {
                      // For recurring SaaS fee, suggested price is $150 per month
                      // quotePrice is stored as per-unit (per month), default to $150
                      const suggestedPricePerMonth = item.suggestedPrice ?? 150;
                      const quotePricePerMonth = item.quotePrice ?? suggestedPricePerMonth;
                      const quantity = item.quantity || 1; // months
                      // Suggested Price and Quote Price should show per-month (not multiplied by quantity)
                      // Only Est Revenue should be calculated as quantity × quote price per month
                      // Calculate discount: compare per-month prices
                      let discount = 0;
                      if (suggestedPricePerMonth > 0) {
                        if (Math.abs(suggestedPricePerMonth - quotePricePerMonth) < 0.01) {
                          discount = 0;
                        } else {
                          discount = (suggestedPricePerMonth - quotePricePerMonth) / suggestedPricePerMonth * 100;
                        }
                      }
                      const approval = getApprovalLevel(Math.max(0, discount));
                      // Est revenue = quote price per month * quantity (months)
                      const estRevenue = quotePricePerMonth * quantity;
                      // Check if this is a default item by checking if it has the default Recurring SaaS Fee name
                      // Blank rows (empty productName and feeType) should be editable, not treated as default
                      // Only items with productName === 'Recurring SaaS (per month)' or feeType === 'Recurring SaaS Fee' are default
                      const isBlankRow = (!item.productName || item.productName === '') && (!item.feeType || item.feeType === '');
                      const isDefaultItem = !isBlankRow && (item.productName === 'Recurring SaaS (per month)' || item.feeType === 'Recurring SaaS Fee');
                      // For default item, use the name; for new items, show empty if both productName and feeType are empty
                      const displayName = isDefaultItem 
                        ? (item.productName || item.feeType || 'Recurring SaaS (per month)')
                        : (item.productName || item.feeType || '');
                      return <tr key={item.id} className="hover:bg-gray-50">
                                  <td className="px-4 py-3">
                                    {isDefaultItem ? (
                                      <span className="text-sm text-gray-900">{displayName}</span>
                                    ) : (
                                      <input type="text" value={displayName} onChange={e => updateCostItem(activeTab, 'recurring-saas-fee', item.id, 'productName', e.target.value)} className="w-full px-2 py-1 border border-gray-300 rounded-md text-sm" placeholder="Enter product name" />
                                    )}
                                  </td>
                                  <td className="px-4 py-3">
                                    <input type="number" value={quantity} onChange={e => {
                                      const newMonths = parseInt(e.target.value) || 0;
                                      updateCostItem(activeTab, 'recurring-saas-fee', item.id, 'quantity', newMonths);
                                    }} className="w-24 px-2 py-1 border border-gray-300 rounded-md text-sm" />
                                  </td>
                                  <td className="px-4 py-3 text-sm">
                                    <span 
                                      onClick={() => {
                                        updateCostItem(activeTab, 'recurring-saas-fee', item.id, 'quotePrice', suggestedPricePerMonth);
                                      }} 
                                      className="cursor-pointer hover:text-blue-600 hover:underline"
                                      title="Click to set Quote Price to Suggested Price ($150 per month)"
                                    >
                                      ${suggestedPricePerMonth.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                    </span>
                                  </td>
                                  <td className="px-4 py-3">
                                    <input type="text" value={formatNumberInput(quotePricePerMonth)} onChange={e => {
                                      const qp = parseNumberInput(e.target.value);
                                      // Quote Price is stored as per-month price (not multiplied by quantity)
                                      // Only update the per-month quote price, don't divide by quantity
                                      updateCostItem(activeTab, 'recurring-saas-fee', item.id, 'quotePrice', qp);
                                    }} className="w-24 px-2 py-1 border border-gray-300 rounded-md text-sm" />
                                  </td>
                                  <td className="px-4 py-3 text-sm">
                                    {discount.toFixed(1)}%
                                  </td>
                                  <td className="px-4 py-3">
                                    <span className={`px-2 py-1 rounded text-xs font-medium ${approval.color}`}>
                                      {approval.level}
                                    </span>
                                  </td>
                                  <td className="px-4 py-3 text-sm font-medium">
                                    ${estRevenue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                  </td>
                                  <td className="px-4 py-3">
                                    <button onClick={() => deleteRow(activeTab, 'recurring-saas-fee', item.id)} className="text-gray-400 hover:text-red-600">
                                      <X size={16} />
                                    </button>
                                  </td>
                                </tr>;
                    })}
                            {/* Platform Fee Rows */}
                            {platformFeeItems.map((item, index) => {
                      // For platform fee, Suggested Price and Quote Price should show per-unit (not multiplied by quantity)
                      // Only Est Revenue should be calculated as quantity × quote price per unit
                      const suggestedPricePerUnit = item.suggestedPrice ?? item.ratePerUnit ?? 100000;
                      const quotePricePerUnit = item.quotePrice ?? suggestedPricePerUnit;
                      const quantity = item.quantity || 1;
                      // Calculate discount: compare per-unit prices
                      let discount = 0;
                      if (suggestedPricePerUnit > 0) {
                        if (Math.abs(suggestedPricePerUnit - quotePricePerUnit) < 0.01) {
                          // Prices are effectively equal (within rounding tolerance)
                          discount = 0;
                        } else {
                          discount = (suggestedPricePerUnit - quotePricePerUnit) / suggestedPricePerUnit * 100;
                        }
                      }
                      const approval = getApprovalLevel(Math.max(0, discount));
                      // Est revenue = quantity × quote price per unit
                      const estRevenue = quantity * quotePricePerUnit;
                      // Check if this is a default item by checking if it has the default Platform Fee name
                      // Blank rows (empty productName and feeType) should be editable, not treated as default
                      // Only items with productName === 'Platform Fee' or feeType === 'Platform Fee' are default
                      const isBlankRow = (!item.productName || item.productName === '') && (!item.feeType || item.feeType === '');
                      const isDefaultItem = !isBlankRow && (item.productName === 'Platform Fee' || item.feeType === 'Platform Fee');
                      // For default item, use the name; for new items, show empty if both productName and feeType are empty
                      const displayName = isDefaultItem 
                        ? (item.productName || item.feeType || 'Platform Fee')
                        : (item.productName || item.feeType || '');
                      return <tr key={item.id} className="hover:bg-gray-50">
                                  <td className="px-4 py-3">
                                    {isDefaultItem ? (
                                      <span className="text-sm text-gray-900">{displayName}</span>
                                    ) : (
                                      <input type="text" value={displayName} onChange={e => updateCostItem(activeTab, 'platform-fee', item.id, 'productName', e.target.value)} className="w-full px-2 py-1 border border-gray-300 rounded-md text-sm" placeholder="Enter product name" />
                                    )}
                                  </td>
                                  <td className="px-4 py-3">
                                    <input type="number" value={quantity} onChange={e => {
                                      const newQuantity = parseInt(e.target.value) || 0;
                                      // Quantity change should NOT affect quote price (per unit)
                                      // Only update the quantity, quote price per unit stays the same
                                      updateCostItem(activeTab, 'platform-fee', item.id, 'quantity', newQuantity);
                                    }} className="w-24 px-2 py-1 border border-gray-300 rounded-md text-sm" />
                                  </td>
                                  <td className="px-4 py-3 text-sm">
                                    <span 
                                      onClick={() => {
                                        // Set quote price per unit to suggested price per unit
                                        updateCostItem(activeTab, 'platform-fee', item.id, 'quotePrice', suggestedPricePerUnit);
                                      }} 
                                      className="cursor-pointer hover:text-blue-600 hover:underline"
                                      title="Click to set Quote Price to Suggested Price (per unit)"
                                    >
                                      ${suggestedPricePerUnit.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                    </span>
                                  </td>
                                  <td className="px-4 py-3">
                                    <input type="text" value={formatNumberInput(quotePricePerUnit)} onChange={e => {
                            const qp = parseNumberInput(e.target.value);
                            // Quote Price is stored as per-unit price (not multiplied by quantity)
                            // Only update the per-unit quote price, don't divide by quantity
                            updateCostItem(activeTab, 'platform-fee', item.id, 'quotePrice', qp);
                          }} className="w-24 px-2 py-1 border border-gray-300 rounded-md text-sm" />
                                  </td>
                                  <td className="px-4 py-3 text-sm">
                                    {discount.toFixed(1)}%
                                  </td>
                                  <td className="px-4 py-3">
                                    <span className={`px-2 py-1 rounded text-xs font-medium ${approval.color}`}>
                                      {approval.level}
                                    </span>
                                  </td>
                                  <td className="px-4 py-3 text-sm font-medium">
                                    ${estRevenue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                  </td>
                                  <td className="px-4 py-3">
                                    <button onClick={() => deleteRow(activeTab, 'platform-fee', item.id)} className="text-gray-400 hover:text-red-600">
                                      <X size={16} />
                                    </button>
                                  </td>
                                </tr>;
                    })}
                          </tbody>
                        </table>
                        <div className="bg-gray-50 px-4 py-3 border-t border-gray-200 flex items-center justify-between">
                          <button onClick={() => {
                            // Always add new rows to platform-fee section so they appear at the end
                            // after Forward Deployed Engineers, Recurring SaaS Fee, and Platform Fee
                            handleAddRow(activeTab, 'platform-fee');
                          }} className="px-3 py-1 bg-black text-white rounded-md text-sm font-medium flex items-center gap-1 hover:bg-gray-800">
                            <Plus size={14} />
                            Add Product
                          </button>
                          <button
                            onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
                              e.stopPropagation();
                              if (confirm('Are you sure you want to delete the Products and Services section for this milestone? This action cannot be undone.')) {
                                // Delete forward-deployed, platform-fee, and recurring-saas-fee sections
                                handleDeleteSection(activeTab, 'forward-deployed');
                                if (platformFeeSection) {
                                  handleDeleteSection(activeTab, 'platform-fee');
                                }
                                if (recurringSaaSFeeSection) {
                                  handleDeleteSection(activeTab, 'recurring-saas-fee');
                                }
                              }
                            }}
                            className="text-gray-400 hover:text-gray-600 p-1.5 rounded transition-colors"
                            title="Delete Products and Services section"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </div>}
                  </div>;
          }
          // Regular section rendering
          return <div key={section.id} className="border border-gray-200 rounded-lg overflow-hidden">
                  <div className="bg-gray-50 px-4 py-3 flex items-center justify-between">
                    <div className="flex items-center gap-2 flex-1 cursor-pointer hover:bg-gray-100 -mx-4 px-4 py-3" onClick={() => toggleSection(activeTab, section.id)}>
                      {section.expanded ? <ChevronDown size={20} /> : <ChevronRight size={20} />}
                      <h3 className="text-lg font-semibold">{section.name}</h3>
                      <span className="text-sm text-gray-500">
                        ({section.items.length}{' '}
                        {section.type === 'platform-fee' ? 'fees' : 'configurations'}
                        )
                      </span>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="text-lg font-semibold">
                        $
                        {calculateSectionRevenue(activeTab, section.id).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </span>
                    </div>
                  </div>
                  {section.expanded && <>
                      {section.type === 'resource' ? <>
                          {/* Default Task Count Section */}
                          <div className="bg-gray-50 border-b border-gray-200 px-4 py-3">
                            <div className="flex items-center gap-6">
                              <div className="flex items-center gap-4">
                                <label className="text-sm font-medium text-gray-700">
                                  Default Task Count:
                                </label>
                                <input type="number" value={defaultTaskVolumes[activeTab]?.[section.id] || (section.id === 'forward-deployed' ? 20 : 300)} onChange={e => updateDefaultTaskVolume(activeTab, section.id, parseInt(e.target.value) || 0)} className="w-32 px-3 py-1.5 border border-gray-300 rounded-md text-sm" placeholder={section.id === 'forward-deployed' ? "20" : "300"} />
                                <span className="text-sm text-gray-500">
                                  This will update all task volumes in this
                                  section
                                </span>
                              </div>
                            </div>
                          </div>
                          {/* Resource Table */}
                          <table className="w-full">
                            <thead className="bg-gray-50">
                              <tr>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase min-w-[140px]">
                                  <div className="flex items-center gap-1">
                                    Region
                                    <div className="relative group">
                                      <Info size={14} className="text-gray-400 cursor-help" />
                                      <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 bg-gray-900 text-white text-xs rounded-lg shadow-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">
                                        Geographic location for resource deployment
                                        <div className="absolute top-full left-1/2 transform -translate-x-1/2 -mt-1">
                                          <div className="border-4 border-transparent border-t-gray-900"></div>
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                </th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                  <div className="flex items-center gap-1">
                                    Complexity
                                    <div className="relative group">
                                      <Info size={14} className="text-gray-400 cursor-help" />
                                      <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 bg-gray-900 text-white text-xs rounded-lg shadow-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">
                                        Difficulty level: Easy, Medium, or Hard
                                        <div className="absolute top-full left-1/2 transform -translate-x-1/2 -mt-1">
                                          <div className="border-4 border-transparent border-t-gray-900"></div>
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                </th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                  <div className="flex items-center gap-1">
                                    AHT
                                    <div className="relative group">
                                      <Info size={14} className="text-gray-400 cursor-help" />
                                      <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 bg-gray-900 text-white text-xs rounded-lg shadow-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 max-w-md whitespace-normal">
                                        Average Handling Time - Total minutes per task (Prompt Generation + Review)
                                        <div className="absolute top-full left-1/2 transform -translate-x-1/2 -mt-1">
                                          <div className="border-4 border-transparent border-t-gray-900"></div>
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                </th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                  <div className="flex items-center gap-1">
                                    Rework Rate (%)
                                    <div className="relative group">
                                      <Info size={14} className="text-gray-400 cursor-help" />
                                      <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 bg-gray-900 text-white text-xs rounded-lg shadow-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 max-w-md whitespace-normal">
                                        Percentage of tasks requiring rework
                                        <div className="absolute top-full left-1/2 transform -translate-x-1/2 -mt-1">
                                          <div className="border-4 border-transparent border-t-gray-900"></div>
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                </th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                  <div className="flex items-center gap-1">
                                    Expert Rate ($/hr)
                                    <div className="relative group">
                                      <Info size={14} className="text-gray-400 cursor-help" />
                                      <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 bg-gray-900 text-white text-xs rounded-lg shadow-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 max-w-md whitespace-normal">
                                        Hourly rate for expert resources
                                        <div className="absolute top-full left-1/2 transform -translate-x-1/2 -mt-1">
                                          <div className="border-4 border-transparent border-t-gray-900"></div>
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                </th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                  <div className="flex items-center gap-1">
                                    Task Count
                                    <div className="relative group">
                                      <Info size={14} className="text-gray-400 cursor-help" />
                                      <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 bg-gray-900 text-white text-xs rounded-lg shadow-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 max-w-md whitespace-normal">
                                        Total number of tasks for this configuration
                                        <div className="absolute top-full left-1/2 transform -translate-x-1/2 -mt-1">
                                          <div className="border-4 border-transparent border-t-gray-900"></div>
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                </th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                  <div className="flex items-center gap-1">
                                    Total Hours
                                    <div className="relative group">
                                      <Info size={14} className="text-gray-400 cursor-help" />
                                      <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 bg-gray-900 text-white text-xs rounded-lg shadow-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 max-w-md whitespace-normal">
                                        Calculated as: AHT × Task Count × (1 + Rework Rate) / 60
                                        <div className="absolute top-full left-1/2 transform -translate-x-1/2 -mt-1">
                                          <div className="border-4 border-transparent border-t-gray-900"></div>
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                </th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                  <div className="flex items-center gap-1">
                                    Unit Cost ($)
                                    <div className="relative group">
                                      <Info size={14} className="text-gray-400 cursor-help" />
                                      <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 bg-gray-900 text-white text-xs rounded-lg shadow-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 max-w-md whitespace-normal">
                                        Cost per task = (Minutes/Task × (1 + Rework Rate%) × Expert Rate) / 60
                                        <div className="absolute top-full left-1/2 transform -translate-x-1/2 -mt-1">
                                          <div className="border-4 border-transparent border-t-gray-900"></div>
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                </th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                  <div className="flex items-center gap-1">
                                    Suggested Price ($)
                                    <div className="relative group">
                                      <Info size={14} className="text-gray-400 cursor-help" />
                                      <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 bg-gray-900 text-white text-xs rounded-lg shadow-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 max-w-md whitespace-normal">
                                        Suggested Price = Unit Cost × 1.4 (40% margin)
                                        <div className="absolute top-full left-1/2 transform -translate-x-1/2 -mt-1">
                                          <div className="border-4 border-transparent border-t-gray-900"></div>
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                </th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                  <div className="flex items-center gap-1">
                                    Quote Price ($)
                                    <div className="relative group">
                                      <Info size={14} className="text-gray-400 cursor-help" />
                                      <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 bg-gray-900 text-white text-xs rounded-lg shadow-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 max-w-md whitespace-normal">
                                        Final quoted price per task (can be adjusted)
                                        <div className="absolute top-full left-1/2 transform -translate-x-1/2 -mt-1">
                                          <div className="border-4 border-transparent border-t-gray-900"></div>
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                </th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                  <div className="flex items-center gap-1">
                                    Approval
                                    <div className="relative group">
                                      <Info size={14} className="text-gray-400 cursor-help" />
                                      <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 bg-gray-900 text-white text-xs rounded-lg shadow-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 max-w-md whitespace-normal">
                                        Approval required based on discount: None (0%), Manager (1-14%), VP of Sales (15-29%), CEO (30%+)
                                        <div className="absolute top-full left-1/2 transform -translate-x-1/2 -mt-1">
                                          <div className="border-4 border-transparent border-t-gray-900"></div>
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                </th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                  <div className="flex items-center gap-1">
                                    Est Revenue ($)
                                    <div className="relative group">
                                      <Info size={14} className="text-gray-400 cursor-help" />
                                      <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 bg-gray-900 text-white text-xs rounded-lg shadow-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 max-w-md whitespace-normal">
                                        Estimated Revenue = Quote Price × Task Count
                                        <div className="absolute top-full left-1/2 transform -translate-x-1/2 -mt-1">
                                          <div className="border-4 border-transparent border-t-gray-900"></div>
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                </th>
                                <th className="px-4 py-3"></th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                              {(section.items as CostItem[]).map(item => {
                                  // Calculate suggested rate and quote rate
                                  const suggestedRate = calculateCostPerTask(item) * 1.4;
                                  const quoteRate = item.quotePrice ?? suggestedRate;
                                  
                                  // Calculate discount for approval logic
                                  let discount = 0;
                                  if (suggestedRate > 0) {
                                    if (Math.abs(suggestedRate - quoteRate) < 0.01) {
                                      discount = 0;
                                    } else {
                                      discount = (suggestedRate - quoteRate) / suggestedRate * 100;
                                    }
                                  }
                                  const approval = getApprovalLevel(Math.max(0, discount));
                                  
                                  // Calculate Est Revenue: Quote Price × Task Count
                                  const estRevenue = quoteRate * item.taskVolume;
                                  
                                  // Calculate Total Hours: AHT × Task Count × (1 + Rework Rate) / 60
                                  const aht = item.promptGenMin + item.reviewMin;
                                  const totalHours = (aht * item.taskVolume * (1 + item.rejectionRate / 100)) / 60;
                                  
                                  return <tr key={item.id} className="hover:bg-gray-50">
                                  <td className="px-4 py-3 min-w-[140px]">
                                    <select value={item.locale} onChange={e => updateCostItem(activeTab, section.id, item.id, 'locale', e.target.value)} className="w-full px-2 py-1 border border-gray-300 rounded-md text-sm">
                                      {localeOptions.map(locale => <option key={locale} value={locale}>
                                          {locale}
                                        </option>)}
                                    </select>
                                  </td>
                                  <td className="px-4 py-3">
                                    <select 
                                      value={item.difficulty} 
                                      onChange={e => updateCostItem(activeTab, section.id, item.id, 'difficulty', e.target.value)} 
                                      className="w-full px-2 py-1 border border-gray-300 rounded-md text-sm"
                                    >
                                      {difficultyOptions.map(diff => <option key={diff} value={diff}>
                                          {diff}
                                        </option>)}
                                    </select>
                                  </td>
                                  <td className="px-4 py-3">
                                    <input 
                                      type="number" 
                                      value={item.promptGenMin + item.reviewMin} 
                                      onChange={e => updateTotalMinutes(activeTab, section.id, item.id, parseFloat(e.target.value) || 0)} 
                                      className="w-20 px-2 py-1 border border-gray-300 rounded-md text-sm"
                                      step="0.1"
                                    />
                                  </td>
                                  <td className="px-4 py-3">
                                    <input 
                                      type="number" 
                                      value={item.rejectionRate} 
                                      onChange={e => updateCostItem(activeTab, section.id, item.id, 'rejectionRate', parseInt(e.target.value) || 0)} 
                                      className="w-20 px-2 py-1 border border-gray-300 rounded-md text-sm"
                                    />
                                  </td>
                                  <td className="px-4 py-3">
                                    <input type="number" value={item.hourlyRate} onChange={e => updateCostItem(activeTab, section.id, item.id, 'hourlyRate', parseInt(e.target.value) || 0)} className="w-20 px-2 py-1 border border-gray-300 rounded-md text-sm" />
                                  </td>
                                  <td className="px-4 py-3">
                                    <input 
                                      type="number" 
                                      value={item.taskVolume} 
                                      onChange={e => updateCostItem(activeTab, section.id, item.id, 'taskVolume', parseInt(e.target.value) || 0)} 
                                      className="w-24 px-2 py-1 border border-gray-300 rounded-md text-sm"
                                    />
                                  </td>
                                  <td className="px-4 py-3 text-sm text-gray-700">
                                    {totalHours.toFixed(1)}
                                  </td>
                                  <td className="px-4 py-3 text-sm">
                                    <span 
                                      onClick={() => {
                                        const unitCost = calculateCostPerTask(item);
                                        updateCostItem(activeTab, section.id, item.id, 'quotePrice', unitCost);
                                      }} 
                                      className="cursor-pointer hover:text-blue-600 hover:underline"
                                      title="Click to set Quote Price to Unit Cost"
                                    >
                                      ${calculateCostPerTask(item).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                    </span>
                                  </td>
                                  <td className="px-4 py-3 text-sm">
                                    <span 
                                      onClick={() => updateCostItem(activeTab, section.id, item.id, 'quotePrice', suggestedRate)} 
                                      className="cursor-pointer hover:text-blue-600 hover:underline"
                                      title="Click to set Quote Price to Suggested Price"
                                    >
                                      ${suggestedRate.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                    </span>
                                  </td>
                                  <td className="px-4 py-3">
                                    <input 
                                      type="text" 
                                      value={formatNumberInput(quoteRate)} 
                                      onChange={e => updateCostItem(activeTab, section.id, item.id, 'quotePrice', parseNumberInput(e.target.value))} 
                                      className="w-24 px-2 py-1 border border-gray-300 rounded-md text-sm"
                                      title="Quote Price per task"
                                    />
                                  </td>
                                  <td className="px-4 py-3">
                                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${approval.color}`}>
                                      {approval.level}
                                    </span>
                                  </td>
                                  <td className="px-4 py-3 text-sm font-medium">
                                    ${estRevenue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                  </td>
                                  <td className="px-4 py-3">
                                    <button onClick={() => deleteRow(activeTab, section.id, item.id)} className="text-gray-400 hover:text-red-600">
                                      <X size={16} />
                                    </button>
                                  </td>
                                </tr>;
                              })}
                            </tbody>
                          </table>
                          <div className="bg-gray-50 px-4 py-3 border-t border-gray-200">
                            <button onClick={e => {
                              e.stopPropagation();
                              handleAddRow(activeTab, section.id);
                            }} className="px-3 py-1 bg-black text-white rounded-md text-sm font-medium flex items-center gap-1 hover:bg-gray-800">
                              <Plus size={14} />
                              Add Product
                            </button>
                          </div>
                        </> : <table className="w-full">
                          <thead className="bg-gray-50">
                            <tr>
                              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                <div className="flex items-center gap-1">
                                  Fee Type
                                  <Info size={14} className="text-gray-400" />
                                </div>
                              </th>
                              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                <div className="flex items-center gap-1">
                                  Unit
                                  <Info size={14} className="text-gray-400" />
                                </div>
                              </th>
                              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                <div className="flex items-center gap-1">
                                  Quantity
                                  <Info size={14} className="text-gray-400" />
                                </div>
                              </th>
                              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                <div className="flex items-center gap-1">
                                  Rate ($/Unit)
                                  <Info size={14} className="text-gray-400" />
                                </div>
                              </th>
                              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                <div className="flex items-center gap-1">
                                  Duration (Months)
                                  <Info size={14} className="text-gray-400" />
                                </div>
                              </th>
                              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                <div className="flex items-center gap-1">
                                  Subtotal ($)
                                  <Info size={14} className="text-gray-400" />
                                </div>
                              </th>
                              <th className="px-4 py-3"></th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-200">
                            {(section.items as PlatformFeeItem[]).map(item => <tr key={item.id} className="hover:bg-gray-50">
                                  <td className="px-4 py-3">
                                    <select value={item.feeType} onChange={e => updateCostItem(activeTab, section.id, item.id, 'feeType', e.target.value)} className="w-full px-2 py-1 border border-gray-300 rounded-md text-sm">
                                      {feeTypeOptions.map(type => <option key={type} value={type}>
                                          {type}
                                        </option>)}
                                    </select>
                                  </td>
                                  <td className="px-4 py-3">
                                    <input type="text" value={item.unit} onChange={e => updateCostItem(activeTab, section.id, item.id, 'unit', e.target.value)} className="w-20 px-2 py-1 border border-gray-300 rounded-md text-sm" />
                                  </td>
                                  <td className="px-4 py-3">
                                    <input type="number" value={item.quantity} onChange={e => updateCostItem(activeTab, section.id, item.id, 'quantity', parseInt(e.target.value) || 0)} className="w-24 px-2 py-1 border border-gray-300 rounded-md text-sm" />
                                  </td>
                                  <td className="px-4 py-3">
                                    <input type="text" value={formatNumberInput(item.ratePerUnit)} onChange={e => updateCostItem(activeTab, section.id, item.id, 'ratePerUnit', parseNumberInput(e.target.value))} className="w-24 px-2 py-1 border border-gray-300 rounded-md text-sm" />
                                  </td>
                                  <td className="px-4 py-3">
                                    <input type="number" value={item.durationMonths} onChange={e => updateCostItem(activeTab, section.id, item.id, 'durationMonths', parseInt(e.target.value) || 0)} className="w-20 px-2 py-1 border border-gray-300 rounded-md text-sm" />
                                  </td>
                                  <td className="px-4 py-3 text-sm font-medium">
                                    $
                                    {calculatePlatformFeeTotal(item).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                  </td>
                                  <td className="px-4 py-3">
                                    <button onClick={() => deleteRow(activeTab, section.id, item.id)} className="text-gray-400 hover:text-red-600">
                                      <X size={16} />
                                    </button>
                                  </td>
                                </tr>)}
                          </tbody>
                        </table>}
                    </>}
                </div>;
        })}
          </div>}
      </div>
      {/* Bottom Bar */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-lg">
        <div className="px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-12">
            <div>
              <div className="text-sm text-gray-600 mb-1">
                Current Milestone
              </div>
              <div className="text-2xl font-semibold">
                $
                {calculateMilestoneRevenue(activeTab).toLocaleString('en-US', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
              })}
              </div>
            </div>
            <div className="h-12 w-px bg-gray-200"></div>
            <div>
              <div className="text-sm text-gray-600 mb-1">
                Total All Milestones
              </div>
              <div className="text-2xl font-semibold text-blue-600">
                $
                {calculateGrandRevenue().toLocaleString('en-US', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
              })}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/configure" className="px-6 py-2.5 border border-gray-300 rounded-lg text-sm font-medium hover:bg-gray-50">
              Back
            </Link>
            <button onClick={handleNext} className="px-6 py-2.5 bg-black text-white rounded-lg text-sm font-medium hover:bg-gray-800">
              Next: Review Pricing
            </button>
          </div>
        </div>
      </div>
      {/* Add padding to bottom to account for fixed bar */}
      <div className="h-24"></div>
      {/* Custom Tab Creation Modal */}
      {showCustomTabModal && <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">Create New Milestone</h3>
              <button onClick={() => {
              setShowCustomTabModal(false);
              setCustomTabName('');
            }} className="text-gray-400 hover:text-gray-600">
                <X size={20} />
              </button>
            </div>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Milestone Name
              </label>
              <input type="text" value={customTabName} onChange={e => setCustomTabName(e.target.value)} onKeyDown={e => {
              if (e.key === 'Enter' && customTabName.trim()) {
                handleCreateCustomTab();
              }
            }} placeholder="Enter milestone name" className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-black" autoFocus />
            </div>
            <div className="flex justify-end gap-3">
              <button onClick={() => {
              setShowCustomTabModal(false);
              setCustomTabName('');
            }} className="px-4 py-2 border border-gray-200 rounded-md text-sm font-medium hover:bg-gray-50">
                Cancel
              </button>
              <button onClick={handleCreateCustomTab} disabled={!customTabName.trim()} className="px-4 py-2 bg-black text-white rounded-md text-sm font-medium hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed">
                Create Milestone
              </button>
            </div>
          </div>
        </div>}
    </div>;
};
export { VolumeAndPricingStep };