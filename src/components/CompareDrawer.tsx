import React, { useState } from 'react';
import { X, Download, Copy, ChevronDown } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

interface Quote {
  id: number;
  name: string;
  description: string;
  term: number;
  totalValue: number;
  services: string[];
  deployment: string;
  createdAt: string;
  status: string;
  industry?: string;
  useCases?: string[];
  dealTypes?: string[];
}

interface CompareDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  selectedQuotes: number[];
  quotes: Quote[];
  viewMode: 'partner' | 'customer';
  onViewModeChange: (mode: 'partner' | 'customer') => void;
}

export function CompareDrawer({
  isOpen,
  onClose,
  selectedQuotes,
  quotes,
  viewMode,
  onViewModeChange
}: CompareDrawerProps) {
  if (!isOpen) return null;

  const selectedQuotesData = quotes.filter(quote => selectedQuotes.includes(quote.id));
  
  // Calculate savings based on comparing to highest value (baseline)
  const calculateSavings = (quote: Quote) => {
    if (selectedQuotesData.length === 0) return 0;
    const maxValue = Math.max(...selectedQuotesData.map(q => q.totalValue));
    // If this quote is the most expensive, no savings
    if (quote.totalValue === maxValue) return 0;
    // Calculate savings as the difference from the highest quote
    return maxValue - quote.totalValue;
  };

  // Calculate annual value for each quote
  const calculateAnnualValue = (quote: Quote) => {
    const contractYears = quote.term / 12;
    return contractYears > 0 ? quote.totalValue / contractYears : quote.totalValue;
  };

  // Generate chart data with Total and Savings
  const generateChartData = () => {
    return selectedQuotesData.map((quote, index) => {
      const savings = calculateSavings(quote);
      return {
        name: `Quote ${index + 1}`,
        'Total': quote.totalValue,
        'Savings': savings > 0 ? savings : 0
      };
    });
  };

  const chartData = generateChartData();
  
  // Custom tooltip formatter
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-lg">
          {payload.map((entry: any, index: number) => (
            <div key={index} className="text-sm" style={{ color: entry.color }}>
              <span className="font-medium">{entry.name}: </span>
              <span>${entry.value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
            </div>
          ))}
        </div>
      );
    }
    return null;
  };

  // Font styles
  const fontStyle = {
    fontFamily: '"BDO Grotesk", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden" style={fontStyle}>
      <div className="absolute inset-0 bg-black bg-opacity-30" onClick={onClose}></div>
      <div className="absolute inset-0 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg shadow-2xl w-full max-w-7xl h-full max-h-[90vh] flex flex-col">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-gray-200">
            <div>
              <h2 className="text-2xl font-semibold text-gray-900">Compare proposals</h2>
              <p className="text-sm text-gray-600 mt-1">Acme & Co.</p>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-gray-700">Viewing as:</span>
                <div className="flex items-center gap-1 p-1 bg-gray-100 rounded-md border border-gray-200">
                  <button
                    className={`flex items-center gap-1 px-3 py-1.5 rounded-md text-sm transition-colors ${viewMode === 'partner' ? 'bg-white shadow-sm font-medium text-black' : 'text-gray-600 hover:text-gray-900'}`}
                    onClick={() => onViewModeChange('partner')}
                  >
                    <span>Partner</span>
                  </button>
                  <button
                    className={`flex items-center gap-1 px-3 py-1.5 rounded-md text-sm transition-colors ${viewMode === 'customer' ? 'bg-white shadow-sm font-medium text-black' : 'text-gray-600 hover:text-gray-900'}`}
                    onClick={() => onViewModeChange('customer')}
                  >
                    <span>Customer</span>
                  </button>
                </div>
              </div>
              <div className="flex gap-2">
                <button className="flex items-center gap-1 px-3 py-1.5 border border-gray-200 bg-white rounded-md text-sm hover:bg-gray-50">
                  <Copy size={14} />
                  <span>Copy</span>
                </button>
                <button className="flex items-center gap-1 px-3 py-1.5 border border-gray-200 bg-white rounded-md text-sm hover:bg-gray-50">
                  <Download size={14} />
                  <span>Export</span>
                </button>
              </div>
              <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
                <X size={20} />
              </button>
            </div>
          </div>

          {/* Main Content */}
          <div className="flex-1 overflow-y-auto p-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Left Panel - Comparison Table */}
              <div className="bg-white border border-gray-200 rounded-lg p-6">
                <h3 className="text-lg font-semibold mb-4">Comparison Details</h3>
                <div className="space-y-4">
                  {/* Header Row */}
                  <div className="grid grid-cols-4 gap-4 pb-3 border-b border-gray-200">
                    <div className="text-sm font-semibold text-gray-700">Metric</div>
                    {selectedQuotesData.map((quote, index) => (
                      <div key={quote.id} className="text-sm font-semibold text-gray-900">
                        Option {index + 1}
                      </div>
                    ))}
                  </div>

                  {/* Contract Term */}
                  <div className="grid grid-cols-4 gap-4 py-3 border-b border-gray-100">
                    <div className="text-sm text-gray-600">Contract Term</div>
                    {selectedQuotesData.map(quote => (
                      <div key={quote.id} className="text-sm font-medium text-gray-900">
                        {quote.term} months ({quote.term / 12} {quote.term === 12 ? 'year' : 'years'})
                      </div>
                    ))}
                  </div>

                  {/* Total Value (Annual) */}
                  <div className="grid grid-cols-4 gap-4 py-3 border-b border-gray-100">
                    <div className="text-sm text-gray-600">Total (annual)</div>
                    {selectedQuotesData.map(quote => {
                      const annualValue = calculateAnnualValue(quote);
                      return (
                        <div key={quote.id} className="text-sm font-semibold text-gray-900">
                          ${annualValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </div>
                      );
                    })}
                  </div>

                  {/* Total Value (TCV) */}
                  <div className="grid grid-cols-4 gap-4 py-3 border-b border-gray-100">
                    <div className="text-sm text-gray-600">Total Contract Value</div>
                    {selectedQuotesData.map(quote => (
                      <div key={quote.id} className="text-sm font-medium text-gray-900">
                        ${quote.totalValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </div>
                    ))}
                  </div>

                  {/* Discount */}
                  <div className="grid grid-cols-4 gap-4 py-3 border-b border-gray-100">
                    <div className="text-sm text-gray-600">Discount</div>
                    {selectedQuotesData.map(quote => {
                      const savings = calculateSavings(quote);
                      const maxValue = Math.max(...selectedQuotesData.map(q => q.totalValue));
                      const discount = savings > 0 && maxValue > 0 ? (savings / maxValue * 100).toFixed(1) : '0';
                      return (
                        <div key={quote.id} className="text-sm font-medium text-gray-900">
                          {savings > 0 ? `${discount}%` : '—'}
                        </div>
                      );
                    })}
                  </div>

                  {/* Total Savings */}
                  <div className="grid grid-cols-4 gap-4 py-3 border-b border-gray-100">
                    <div className="text-sm text-gray-600">Total savings</div>
                    {selectedQuotesData.map(quote => {
                      const savings = calculateSavings(quote);
                      return (
                        <div key={quote.id} className="text-sm font-medium text-gray-900">
                          {savings > 0 ? `($${savings.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })})` : '—'}
                        </div>
                      );
                    })}
                  </div>

                  {/* Details */}
                  <div className="grid grid-cols-4 gap-4 py-3 border-b border-gray-100">
                    <div className="text-sm text-gray-600 flex items-center gap-1">
                      Details
                      <ChevronDown size={14} className="text-gray-400" />
                    </div>
                    {selectedQuotesData.map(quote => (
                      <div key={quote.id} className="text-sm text-gray-700">
                        {quote.industry && quote.useCases && quote.useCases.length > 0 
                          ? `${quote.industry} • ${quote.useCases.join(', ')}`
                          : quote.name}
                      </div>
                    ))}
                  </div>

                  {/* Notes */}
                  <div className="grid grid-cols-4 gap-4 py-3">
                    <div className="text-sm text-gray-600">Notes</div>
                    {selectedQuotesData.map(quote => (
                      <div key={quote.id}>
                        <textarea
                          className="w-full h-20 p-2 border border-gray-200 rounded-md text-sm bg-gray-50 resize-none"
                          placeholder="Add notes..."
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right Panel - Chart */}
              <div className="bg-white border border-gray-200 rounded-lg p-6">
                <h3 className="text-lg font-semibold mb-6">Visual Comparison</h3>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={chartData}
                      margin={{ top: 20, right: 30, left: 20, bottom: 20 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                      <XAxis
                        dataKey="name"
                        tick={{ fill: '#6b7280', fontSize: 12 }}
                        axisLine={{ stroke: '#e5e7eb' }}
                      />
                      <YAxis
                        tick={{ fill: '#6b7280', fontSize: 12 }}
                        axisLine={{ stroke: '#e5e7eb' }}
                        tickFormatter={(value) => `$${(value / 1000).toFixed(0)}k`}
                      />
                      <Tooltip content={<CustomTooltip />} />
                      <Legend
                        wrapperStyle={{ paddingTop: '20px' }}
                        iconType="circle"
                        formatter={(value) => <span style={{ color: '#374151', fontSize: '12px' }}>{value}</span>}
                      />
                      <Bar
                        dataKey="Total"
                        stackId="a"
                        fill="#065f46"
                        name="Total"
                        radius={[0, 0, 0, 0]}
                      />
                      <Bar
                        dataKey="Savings"
                        stackId="a"
                        fill="#14b8a6"
                        name="Savings"
                        radius={[4, 4, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                {/* Legend */}
                <div className="flex justify-center gap-6 mt-4">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: '#065f46' }}></div>
                    <span className="text-xs text-gray-600">Total</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: '#14b8a6' }}></div>
                    <span className="text-xs text-gray-600">Savings</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="p-6 border-t border-gray-200 flex justify-end gap-3">
            <button
              onClick={onClose}
              className="px-6 py-2 border border-gray-200 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              Done
            </button>
            <button
              className="px-6 py-2 bg-green-700 text-white rounded-md text-sm font-medium hover:bg-green-800"
            >
              Create slide
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
