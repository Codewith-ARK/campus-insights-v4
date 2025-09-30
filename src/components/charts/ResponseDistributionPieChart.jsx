'use client';

import { Pie, PieChart, ResponsiveContainer, Tooltip, Legend, Cell } from 'recharts';

const COLORS = [
    "hsl(var(--destructive))",
    "hsl(var(--chart-4))",
    "hsl(var(--chart-2))",
    "hsl(var(--chart-5))",
    "hsl(var(--chart-3))",
];

export function ResponseDistributionPieChart({ data }) {
    if (data.every(item => item.value === 0)) {
        return <div className="flex h-[250px] items-center justify-center text-muted-foreground">No data for this question yet.</div>
    }
    return (
        <div className="h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                    <Tooltip
                        contentStyle={{
                            background: "hsl(var(--background))",
                            borderColor: "hsl(var(--border))"
                        }}
                    />
                    <Pie
                        data={data}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                        nameKey="name"
                    >
                        {data.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                    </Pie>
                    <Legend />
                </PieChart>
            </ResponsiveContainer>
        </div>
    );
}
