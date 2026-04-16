'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';

// Color constants (not CSS variables for Recharts compatibility)
const COLORS = {
  primary: '#6366f1',
  accent: '#10b981',
  chart1: '#6366f1',
  chart2: '#10b981',
  chart3: '#f59e0b',
  chart4: '#8b5cf6',
  chart5: '#06b6d4',
  muted: '#94a3b8',
};

// Mock data for charts
const deliveriesOverTime = [
  { date: 'Mon', completed: 45, failed: 2 },
  { date: 'Tue', completed: 52, failed: 3 },
  { date: 'Wed', completed: 48, failed: 1 },
  { date: 'Thu', completed: 61, failed: 4 },
  { date: 'Fri', completed: 55, failed: 2 },
  { date: 'Sat', completed: 38, failed: 1 },
  { date: 'Sun', completed: 25, failed: 0 },
];

const deliveryTimeData = [
  { hour: '6AM', avgTime: 28 },
  { hour: '8AM', avgTime: 32 },
  { hour: '10AM', avgTime: 35 },
  { hour: '12PM', avgTime: 42 },
  { hour: '2PM', avgTime: 38 },
  { hour: '4PM', avgTime: 45 },
  { hour: '6PM', avgTime: 40 },
  { hour: '8PM', avgTime: 30 },
];

const driverPerformance = [
  { name: 'John D.', deliveries: 128, onTime: 95 },
  { name: 'Sarah M.', deliveries: 115, onTime: 98 },
  { name: 'Mike R.', deliveries: 142, onTime: 92 },
  { name: 'Emily C.', deliveries: 108, onTime: 97 },
  { name: 'Alex J.', deliveries: 98, onTime: 94 },
];

const deliveryStatusDistribution = [
  { name: 'Delivered', value: 324, color: COLORS.accent },
  { name: 'In Transit', value: 45, color: COLORS.primary },
  { name: 'Pending', value: 28, color: COLORS.chart3 },
  { name: 'Failed', value: 13, color: '#ef4444' },
];

const distanceByDay = [
  { date: 'Mon', distance: 245 },
  { date: 'Tue', distance: 312 },
  { date: 'Wed', distance: 287 },
  { date: 'Thu', distance: 356 },
  { date: 'Fri', distance: 298 },
  { date: 'Sat', distance: 189 },
  { date: 'Sun', distance: 125 },
];

export function DeliveriesChart() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Deliveries This Week</CardTitle>
        <CardDescription>Completed vs failed deliveries per day</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={deliveriesOverTime}>
              <defs>
                <linearGradient id="colorCompleted" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={COLORS.accent} stopOpacity={0.3} />
                  <stop offset="95%" stopColor={COLORS.accent} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="date" tick={{ fill: '#64748b', fontSize: 12 }} />
              <YAxis tick={{ fill: '#64748b', fontSize: 12 }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#fff',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px',
                }}
              />
              <Area
                type="monotone"
                dataKey="completed"
                stroke={COLORS.accent}
                strokeWidth={2}
                fill="url(#colorCompleted)"
                name="Completed"
              />
              <Area
                type="monotone"
                dataKey="failed"
                stroke="#ef4444"
                strokeWidth={2}
                fill="#fef2f2"
                name="Failed"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}

export function DeliveryTimeChart() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Average Delivery Time</CardTitle>
        <CardDescription>Minutes per delivery by time of day</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={deliveryTimeData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="hour" tick={{ fill: '#64748b', fontSize: 12 }} />
              <YAxis tick={{ fill: '#64748b', fontSize: 12 }} unit=" min" />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#fff',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px',
                }}
                formatter={(value) => [`${value} min`, 'Avg Time']}
              />
              <Line
                type="monotone"
                dataKey="avgTime"
                stroke={COLORS.primary}
                strokeWidth={2}
                dot={{ fill: COLORS.primary, strokeWidth: 2 }}
                activeDot={{ r: 6, fill: COLORS.primary }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}

export function DriverPerformanceChart() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Driver Performance</CardTitle>
        <CardDescription>Deliveries completed and on-time percentage</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={driverPerformance} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis type="number" tick={{ fill: '#64748b', fontSize: 12 }} />
              <YAxis 
                dataKey="name" 
                type="category" 
                tick={{ fill: '#64748b', fontSize: 12 }} 
                width={80}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#fff',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px',
                }}
              />
              <Legend />
              <Bar dataKey="deliveries" fill={COLORS.primary} name="Deliveries" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}

export function DeliveryStatusChart() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Delivery Status Distribution</CardTitle>
        <CardDescription>Current status of all deliveries</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={deliveryStatusDistribution}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={4}
                dataKey="value"
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                labelLine={false}
              >
                {deliveryStatusDistribution.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: '#fff',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px',
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}

export function DistanceChart() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Total Distance Covered</CardTitle>
        <CardDescription>Kilometers traveled per day this week</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={distanceByDay}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="date" tick={{ fill: '#64748b', fontSize: 12 }} />
              <YAxis tick={{ fill: '#64748b', fontSize: 12 }} unit=" km" />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#fff',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px',
                }}
                formatter={(value) => [`${value} km`, 'Distance']}
              />
              <Bar dataKey="distance" fill={COLORS.chart5} radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
