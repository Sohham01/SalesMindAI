import {
    ResponsiveContainer,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
} from "recharts";
import CustomTooltip from "./CustomTooltip";

function CustomerChart({ customers }) {

    const cityCounts = {};

    customers.forEach(customer => {

        cityCounts[customer.city] =
            (cityCounts[customer.city] || 0) + 1;

    });

    const data = Object.keys(cityCounts).map(city => ({
        city,
        customers: cityCounts[city]
    }));

    return (

        <ResponsiveContainer
            width="100%"
            height={300}
        >

            <BarChart
                data={data}
                fill="#1976d2"
                radius={[8, 8, 0, 0]}
            >

                <XAxis dataKey="city" />

                <YAxis />

                <Tooltip content={<CustomTooltip />} />

                <Bar
                    dataKey="customers"
                />

                <CartesianGrid strokeDasharray="3 3" />
                <Legend />

            </BarChart>

        </ResponsiveContainer>

    );

}

export default CustomerChart;