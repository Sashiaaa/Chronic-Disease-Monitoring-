interface VitalsData {
  date: string;
  bloodPressureSystolic?: number;
  bloodPressureDiastolic?: number;
  bloodSugar?: number;
  weight?: number;
  heartRate?: number;
  temperature?: number;
}

interface VitalsChartProps {
  data: VitalsData[];
}

export function VitalsChart({ data }: VitalsChartProps) {
  if (!data || data.length === 0) {
    return (
      <div className="bg-slate-50 rounded-xl p-8 text-center">
        <p className="text-slate-500">No data available for trends analysis</p>
      </div>
    );
  }

  // Simple chart implementation using CSS
  const getChartData = (field: keyof VitalsData) => {
    const values = data
      .map(d => d[field] as number)
      .filter(v => v !== undefined && v !== null);
    
    if (values.length === 0) return null;
    
    const min = Math.min(...values);
    const max = Math.max(...values);
    const range = max - min || 1;
    
    return values.map((value, index) => ({
      value,
      percentage: ((value - min) / range) * 100,
      date: data[index]?.date,
    }));
  };

  const charts = [
    {
      title: "Blood Pressure (Systolic)",
      data: getChartData("bloodPressureSystolic"),
      color: "bg-red-500",
      unit: "mmHg",
    },
    {
      title: "Blood Sugar",
      data: getChartData("bloodSugar"),
      color: "bg-blue-500",
      unit: "mg/dL",
    },
    {
      title: "Heart Rate",
      data: getChartData("heartRate"),
      color: "bg-green-500",
      unit: "bpm",
    },
    {
      title: "Weight",
      data: getChartData("weight"),
      color: "bg-purple-500",
      unit: "kg",
    },
  ];

  return (
    <div className="space-y-8">
      {charts.map((chart) => {
        if (!chart.data) return null;
        
        return (
          <div key={chart.title} className="bg-white rounded-xl p-6 border border-slate-200">
            <h4 className="text-lg font-semibold text-slate-800 mb-4">
              {chart.title}
            </h4>
            
            <div className="relative h-32 bg-slate-50 rounded-lg p-4">
              <div className="flex items-end justify-between h-full">
                {chart.data.map((point, index) => (
                  <div
                    key={index}
                    className="flex flex-col items-center group relative"
                    style={{ width: `${100 / chart.data!.length}%` }}
                  >
                    <div
                      className={`${chart.color} rounded-t transition-all duration-300 hover:opacity-80 w-4`}
                      style={{ height: `${point.percentage}%` }}
                    />
                    
                    {/* Tooltip */}
                    <div className="absolute bottom-full mb-2 opacity-0 group-hover:opacity-100 transition-opacity bg-slate-800 text-white text-xs rounded px-2 py-1 whitespace-nowrap">
                      {point.value} {chart.unit}
                      <br />
                      {point.date}
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="flex justify-between text-sm text-slate-600 mt-2">
              <span>
                Min: {Math.min(...chart.data.map(d => d.value))} {chart.unit}
              </span>
              <span>
                Max: {Math.max(...chart.data.map(d => d.value))} {chart.unit}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
