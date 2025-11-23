
import React, { useState, useEffect } from 'react';
import Navbar from '@/components/layout/Navbar';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { getSalaryData, getSalaryByLocation, getSalaryByExperience, getSalaryTrends } from '@/utils/localData';
import { SalaryData, SalaryByLocation, SalaryByExperience, SalaryTrend } from '@/utils/types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, Legend } from 'recharts';
import { DollarSign, TrendingUp, MapPin, Clock } from 'lucide-react';
import PageTransition from '@/components/layout/PageTransition';

const SalaryInsights: React.FC = () => {
  const [salaryData, setSalaryData] = useState<SalaryData[]>([]);
  const [salaryByLocation, setSalaryByLocation] = useState<SalaryByLocation[]>([]);
  const [salaryByExperience, setSalaryByExperience] = useState<SalaryByExperience[]>([]);
  const [salaryTrends, setSalaryTrends] = useState<SalaryTrend[]>([]);
  const [selectedPosition, setSelectedPosition] = useState<string>('all');
  
  useEffect(() => {
    // Load salary data
    const salaries = getSalaryData();
    setSalaryData(salaries);
    
    // Load location data
    const locationData = getSalaryByLocation();
    setSalaryByLocation(locationData);
    
    // Load experience data
    const experienceData = getSalaryByExperience();
    setSalaryByExperience(experienceData);
    
    // Load trend data
    const trendData = getSalaryTrends();
    setSalaryTrends(trendData);
  }, []);
  
  // Filter salary data by position if selected
  const filteredSalaryData = selectedPosition === 'all' 
    ? salaryData 
    : salaryData.filter(item => item.position === selectedPosition);
  
  // Format currency for display
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0
    }).format(value);
  };
  
  return (
    <PageTransition>
      <div className="min-h-screen bg-background">
        <Navbar />
        
        <div className="container mx-auto pt-24 px-4 pb-12">
          <div className="max-w-6xl mx-auto">
            <div className="mb-6">
              <h1 className="text-3xl font-bold mb-2">Salary Insights</h1>
              <p className="text-muted-foreground">
                Explore salary data for different positions, locations, and experience levels
              </p>
            </div>
            
            <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8">
              <div className="flex items-center mb-4 md:mb-0">
                <DollarSign className="h-5 w-5 text-green-600 mr-2" />
                <span className="font-medium">Filter by Job Position:</span>
              </div>
              
              <Select value={selectedPosition} onValueChange={setSelectedPosition}>
                <SelectTrigger className="w-[260px]">
                  <SelectValue placeholder="Select a position" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Positions</SelectItem>
                  {salaryData.map((item) => (
                    <SelectItem key={item.position} value={item.position}>
                      {item.position}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <Tabs defaultValue="overview" className="mb-12">
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="location">By Location</TabsTrigger>
                <TabsTrigger value="experience">By Experience</TabsTrigger>
                <TabsTrigger value="trends">Salary Trends</TabsTrigger>
              </TabsList>
              
              <TabsContent value="overview">
                <Card className="mb-8">
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <TrendingUp className="h-5 w-5 text-green-600 mr-2" />
                      Salary Ranges by Position
                    </CardTitle>
                    <CardDescription>
                      Comparing median, minimum, and maximum salaries for different positions
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="h-[400px] w-full">
                      {filteredSalaryData.length > 0 ? (
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart
                            data={filteredSalaryData}
                            margin={{ top: 20, right: 30, left: 30, bottom: 70 }}
                          >
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis 
                              dataKey="position" 
                              angle={-45}
                              textAnchor="end"
                              tick={{ fontSize: 12 }}
                              height={70}
                            />
                            <YAxis 
                              tickFormatter={(value) => `$${value/1000}k`} 
                              domain={[0, 'dataMax + 20000']}
                            />
                            <Tooltip 
                              formatter={(value) => [formatCurrency(Number(value)), 'Salary']} 
                              labelFormatter={(value) => `Position: ${value}`}
                            />
                            <Bar dataKey="min" name="Minimum" fill="#9BD0F5" />
                            <Bar dataKey="median" name="Median" fill="#36A2EB" />
                            <Bar dataKey="max" name="Maximum" fill="#4C6FFF" />
                          </BarChart>
                        </ResponsiveContainer>
                      ) : (
                        <div className="h-full flex items-center justify-center text-muted-foreground">
                          No data available for the selected position.
                        </div>
                      )}
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8">
                      {filteredSalaryData.map((item) => (
                        <Card key={item.position} className="bg-slate-50">
                          <CardContent className="pt-6">
                            <h3 className="font-semibold text-lg mb-2">{item.position}</h3>
                            <div className="space-y-2">
                              <div className="flex justify-between">
                                <span className="text-muted-foreground">Median:</span>
                                <span className="font-medium text-green-600">{formatCurrency(item.median)}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-muted-foreground">Range:</span>
                                <span>{formatCurrency(item.min)} - {formatCurrency(item.max)}</span>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
              
              <TabsContent value="location">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <MapPin className="h-5 w-5 text-green-600 mr-2" />
                      Salary by Location
                    </CardTitle>
                    <CardDescription>
                      Comparing average salaries across different cities
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="h-[400px] w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                          data={salaryByLocation}
                          margin={{ top: 20, right: 30, left: 30, bottom: 5 }}
                          layout="vertical"
                        >
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis 
                            type="number" 
                            tickFormatter={(value) => `$${value/1000}k`}
                            domain={[60000, 'dataMax + 10000']}
                          />
                          <YAxis type="category" dataKey="location" width={100} />
                          <Tooltip 
                            formatter={(value) => [formatCurrency(Number(value)), 'Average Salary']} 
                            labelFormatter={(value) => `Location: ${value}`}
                          />
                          <Bar dataKey="value" name="Average Salary" fill="#4C6FFF" barSize={30} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                    
                    <div className="mt-6">
                      <h3 className="text-lg font-medium mb-4">Key Insights:</h3>
                      <ul className="space-y-2 text-muted-foreground">
                        <li className="flex items-start">
                          <span className="inline-block bg-blue-500 rounded-full h-2 w-2 mt-2 mr-2"></span>
                          Tech hubs like San Francisco and New York consistently offer the highest salaries.
                        </li>
                        <li className="flex items-start">
                          <span className="inline-block bg-blue-500 rounded-full h-2 w-2 mt-2 mr-2"></span>
                          Remote work opportunities are expanding, potentially reducing location-based salary differences.
                        </li>
                        <li className="flex items-start">
                          <span className="inline-block bg-blue-500 rounded-full h-2 w-2 mt-2 mr-2"></span>
                          Cost of living adjustments should be considered when comparing salaries across locations.
                        </li>
                      </ul>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
              
              <TabsContent value="experience">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <Clock className="h-5 w-5 text-green-600 mr-2" />
                      Salary by Experience Level
                    </CardTitle>
                    <CardDescription>
                      How experience impacts salary across the industry
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="h-[400px] w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                          data={salaryByExperience}
                          margin={{ top: 20, right: 30, left: 30, bottom: 5 }}
                        >
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="experience" />
                          <YAxis 
                            tickFormatter={(value) => `$${value/1000}k`}
                            domain={[0, 'dataMax + 20000']}
                          />
                          <Tooltip 
                            formatter={(value) => [formatCurrency(Number(value)), 'Average Salary']} 
                            labelFormatter={(value) => `Experience: ${value}`}
                          />
                          <Bar 
                            dataKey="value" 
                            name="Average Salary" 
                            fill="#4C6FFF" 
                            radius={[4, 4, 0, 0]}
                          />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                    
                    <div className="mt-6">
                      <h3 className="text-lg font-medium mb-4">Experience Benefits:</h3>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <Card className="bg-slate-50">
                          <CardContent className="pt-6">
                            <h4 className="font-medium mb-2">Early Career (0-3 years)</h4>
                            <p className="text-sm text-muted-foreground">
                              Focus on skill development and building a portfolio. Expect entry-level salaries with rapid growth potential.
                            </p>
                          </CardContent>
                        </Card>
                        
                        <Card className="bg-slate-50">
                          <CardContent className="pt-6">
                            <h4 className="font-medium mb-2">Mid Career (3-7 years)</h4>
                            <p className="text-sm text-muted-foreground">
                              Leverage specialized skills and experience for significant salary increases. Consider leadership roles.
                            </p>
                          </CardContent>
                        </Card>
                        
                        <Card className="bg-slate-50">
                          <CardContent className="pt-6">
                            <h4 className="font-medium mb-2">Senior Level (7+ years)</h4>
                            <p className="text-sm text-muted-foreground">
                              Highest earning potential with strategic roles, management positions, or specialized expertise.
                            </p>
                          </CardContent>
                        </Card>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
              
              <TabsContent value="trends">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <TrendingUp className="h-5 w-5 text-green-600 mr-2" />
                      Salary Trends Over Time
                    </CardTitle>
                    <CardDescription>
                      How tech salaries have evolved in recent years
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="h-[400px] w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart
                          data={salaryTrends}
                          margin={{ top: 20, right: 30, left: 30, bottom: 5 }}
                        >
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="year" />
                          <YAxis 
                            tickFormatter={(value) => `$${value/1000}k`}
                            domain={['dataMin - 10000', 'dataMax + 10000']}
                          />
                          <Tooltip 
                            formatter={(value) => [formatCurrency(Number(value)), 'Average Salary']} 
                            labelFormatter={(value) => `Year: ${value}`}
                          />
                          <Legend />
                          <Line 
                            type="monotone" 
                            dataKey="value" 
                            name="Average Tech Salary" 
                            stroke="#4C6FFF" 
                            strokeWidth={3}
                            dot={{ r: 6 }}
                            activeDot={{ r: 8 }}
                          />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                    
                    <div className="mt-8 bg-slate-50 p-6 rounded-lg">
                      <h3 className="text-lg font-medium mb-4">Growth Factors & Future Outlook</h3>
                      <ul className="space-y-4">
                        <li className="flex items-start">
                          <div className="bg-blue-500 rounded-full h-6 w-6 flex items-center justify-center text-white font-medium mr-3 mt-0.5">1</div>
                          <div>
                            <h4 className="font-medium">Increased Demand</h4>
                            <p className="text-sm text-muted-foreground">
                              Growing demand for tech talent across all industries has driven consistent salary growth.
                            </p>
                          </div>
                        </li>
                        
                        <li className="flex items-start">
                          <div className="bg-blue-500 rounded-full h-6 w-6 flex items-center justify-center text-white font-medium mr-3 mt-0.5">2</div>
                          <div>
                            <h4 className="font-medium">Emerging Technologies</h4>
                            <p className="text-sm text-muted-foreground">
                              Skills in AI, machine learning, and blockchain command premium salaries.
                            </p>
                          </div>
                        </li>
                        
                        <li className="flex items-start">
                          <div className="bg-blue-500 rounded-full h-6 w-6 flex items-center justify-center text-white font-medium mr-3 mt-0.5">3</div>
                          <div>
                            <h4 className="font-medium">Future Projection</h4>
                            <p className="text-sm text-muted-foreground">
                              Tech salaries are projected to continue rising, though at a more moderate pace over the next few years.
                            </p>
                          </div>
                        </li>
                      </ul>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </div>
    </PageTransition>
  );
};

export default SalaryInsights;
