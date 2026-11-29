import Highcharts from "highcharts";
import HighchartsReact from "highcharts-react-official";
import { useMemo } from "react";
import { ImSpinner6 } from "react-icons/im";

type CreditUsageProps = {
    creditCardList: any[],
    loading: boolean
};

const CreditUsage = ({ creditCardList, loading }: CreditUsageProps) => {

    // Bill amount per card (only cards with a bill)
    const seriesData = useMemo(() =>
        creditCardList
            .filter((row: any) => Number(row.amount) > 0)
            .map((row: any) => ({
                name: `${row.name} ••${row.last_digit}`,
                y: Number(row.amount),
            })),
        [creditCardList]
    );

    const totalAmount = seriesData.reduce((sum, row) => sum + row.y, 0);

    // Memoized so parent re-renders (e.g. payment status loading) don't call
    // chart.update with a fresh options object and replay the animation.
    const options = useMemo<Highcharts.Options>(() => ({
        chart: {
            type: "pie",
            backgroundColor: "none",
            height: 320,
        },
        credits: { enabled: false },
        title: {
            text: `₹ ${totalAmount.toLocaleString("en-IN")}`,
            verticalAlign: "middle",
            y: 10,
            style: { color: "#FFFFFF", fontSize: "18px", fontWeight: "bold" },
        },
        subtitle: {
            text: "Total Bill",
            verticalAlign: "middle",
            y: 28,
            style: { color: "#94a3b8", fontSize: "12px" },
        },
        tooltip: {
            pointFormat: "<b>₹ {point.y:,.0f}</b> ({point.percentage:.1f}%)",
        },
        legend: { enabled: false },
        plotOptions: {
            pie: {
                showInLegend: false,
                cursor: "pointer",
                borderRadius: 6,
                borderWidth: 2,
                borderColor: "#0f172a",
                innerSize: "70%",
                dataLabels: {
                    enabled: true,
                    format: "{point.percentage:.0f}%",
                    distance: 12,
                    style: { color: "#FFFFFF", textOutline: "none", fontWeight: "normal" },
                },
            },
        },
        series: [
            {
                type: "pie",
                name: "Bill Amount",
                data: seriesData,
            },
        ],
    }), [seriesData, totalAmount]);

    return (
        <div className="bg-slate-900 rounded-sm border-1 border-slate-700">
            <h1 className="text-center text-gray-300 font-bold pt-2">Credit Usage</h1>

            {loading ? (
                <div className="min-h-80 flex justify-center items-center gap-1">
                    <ImSpinner6 className="animate-spin text-gray-300" />
                    <p className="text-gray-300">Rendering...</p>
                </div>
            ) : seriesData.length === 0 ? (
                <div className="min-h-80 flex justify-center items-center">
                    <p className="text-gray-400 text-sm">No bill amount to show.</p>
                </div>
            ) : (
                <HighchartsReact highcharts={Highcharts} options={options} />
            )}
        </div>
    );
};

export default CreditUsage;
