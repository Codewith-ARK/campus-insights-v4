'use client';

import { Line, LineChart, CartesianGrid, ResponsiveContainer, XAxis, YAxis, Tooltip, Legend } from 'recharts';
import { format } from 'date-fns';

const chartConfig = {
    submissions: {
      label: "Submissions",
      color: "hsl(var(--chart-1))",
    },
};

export function SubmissionTrendLineChart({ data }) {
    if (!data || data.length === 0) {
        return <div className="flex h-[350px] items-center justify-center text-muted-foreground">No submission data to display trend.</div>
    }

    const processData = (responses) => {
        const countsByDay = responses.reduce((acc, res) => {
            if (!res.id) return acc;
            const date = format(new Date(res.id), 'yyyy-MM-dd');
            acc[date] = (acc[date] || 0) + 1;
            return acc;
        }, {});
        
        const sortedData = Object.keys(countsByDay).map(date => ({
            date,
            submissions: countsByDay[date]
        })).sort((a,b) => new Date(a.date) - new Date(b.date));

        // Ensure there are at least two data points for a line to be drawn
        if (sortedData.length === 1) {
            return [{...sortedData[0]}, {...sortedData[0], submissions: sortedData[0].submissions}]
        }

        return sortedData;
    }

    const chartData = processData(data);
    
    if (chartData.length < 1) {
       return <div className="flex h-[350px] items-center justify-center text-muted-foreground">No submission data to display trend.</div>
    }


    return (
        <div className="h-[350px]">
            <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis 
                        dataKey="date" 
                        tickFormatter={(str) => {
                           if (chartData.length === 1) return format(new Date(str), 'MMM d');
                           return format(new Date(str), 'MMM d');
                        }}
                        domain={['dataMin', 'dataMax']}
                        type="category"
                    />
                    <YAxis allowDecimals={false} />
                    <Tooltip
                        contentStyle={{
                            background: "hsl(var(--background))",
                            borderColor: "hsl(var(--border))"
                        }}
                    />
                    <Legend />
                    <Line type="monotone" dataKey="submissions" stroke={chartConfig.submissions.color} strokeWidth={2} dot={false} />
                </LineChart>
            </ResponsiveContainer>
        </div>
    );
}
