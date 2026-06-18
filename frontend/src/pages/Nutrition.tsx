import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../store';
import { fetchDailyNutrition, updateDailyNutrition, fetchNutritionHistory } from '../store/slices/nutritionSlice';
import { fetchMetrics } from '../store/slices/metricsSlice';
import { BarChart, Bar, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ComposedChart } from 'recharts';
import { Flame, Apple, Droplet, ChevronLeft, ChevronRight, Save, Plus, Coffee, ShieldAlert } from 'lucide-react';

export default function Nutrition() {
  const dispatch = useDispatch<AppDispatch>();
  
  const user = useSelector((state: RootState) => state.auth.user);
  const nutrition = useSelector((state: RootState) => state.nutrition);
  const metrics = useSelector((state: RootState) => state.metrics.metrics);

  const [targetDate, setTargetDate] = useState(new Date().toISOString().split('T')[0]);

  // Local inputs
  const [calories, setCalories] = useState(0);
  const [protein, setProtein] = useState(0);
  const [carbs, setCarbs] = useState(0);
  const [fat, setFat] = useState(0);
  const [water, setWater] = useState(0);

  const [isSavedMsgVisible, setIsSavedMsgVisible] = useState(false);

  // Sync inputs with Redux daily log when date changes or loads
  useEffect(() => {
    dispatch(fetchDailyNutrition(targetDate));
  }, [targetDate, dispatch]);

  useEffect(() => {
    setCalories(nutrition.daily.calories || 0);
    setProtein(nutrition.daily.protein || 0);
    setCarbs(nutrition.daily.carbs || 0);
    setFat(nutrition.daily.fat || 0);
    setWater(nutrition.daily.water || 0);
  }, [nutrition.daily]);

  // Load history on mount
  useEffect(() => {
    dispatch(fetchNutritionHistory());
    dispatch(fetchMetrics());
  }, [dispatch]);

  // Change active logging date
  const handleOffsetDate = (offset: number) => {
    const activeDate = new Date(targetDate);
    activeDate.setDate(activeDate.getDate() + offset);
    setTargetDate(activeDate.toISOString().split('T')[0]);
  };

  // Submit macro changes
  const handleSaveNutrition = () => {
    dispatch(updateDailyNutrition({
      date: targetDate,
      fields: { calories, protein, carbs, fat, water }
    })).then(() => {
      setIsSavedMsgVisible(true);
      setTimeout(() => setIsSavedMsgVisible(false), 3000);
      dispatch(fetchNutritionHistory()); // Reload history for chart
    });
  };

  // Quick addition macros helper
  const handleQuickAdd = (cals: number, prot: number, carbsVal: number = 0, fatVal: number = 0) => {
    setCalories(prev => prev + cals);
    setProtein(prev => prev + prot);
    setCarbs(prev => prev + carbsVal);
    setFat(prev => prev + fatVal);
  };

  // Merge calorie history with weight metrics for the trend chart
  const getTrendChartData = () => {
    const dataMap: Record<string, { date: string; Calories: number; Weight?: number }> = {};
    
    // Fill in last 14 days dates to make sure we show a clean sequence
    for (let i = 13; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dStr = d.toISOString().split('T')[0];
      dataMap[dStr] = {
        date: d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
        Calories: 0
      };
    }

    // Merge nutrition logs
    nutrition.history.forEach(h => {
      if (dataMap[h.date]) {
        dataMap[h.date].Calories = h.calories;
      }
    });

    // Merge weight metrics
    metrics.forEach(m => {
      const mDateStr = new Date(m.date).toISOString().split('T')[0];
      if (dataMap[mDateStr]) {
        dataMap[mDateStr].Weight = m.weight;
      }
    });

    return Object.values(dataMap);
  };

  const calTarget = user?.calorieTarget || 2500;
  const proTarget = user?.proteinTarget || 150;
  
  const calPercent = Math.min(Math.round((calories / calTarget) * 100), 100);
  const proPercent = Math.min(Math.round((protein / proTarget) * 100), 100);
  const waterPercent = Math.min(Math.round((water / 3000) * 100), 100);

  const trendData = getTrendChartData();

  return (
    <div className="flex flex-col gap-6 select-none">
      
      {/* HEADER SECTION */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b-2 border-iron-850 pb-5">
        <div>
          <h1 className="text-4xl md:text-5xl font-display text-white tracking-wider">IRON KITCHEN</h1>
          <p className="text-xs text-iron-500 uppercase font-bold tracking-widest mt-1">
            Fuel protein synthesis, log calories, and track calories vs weight trend
          </p>
        </div>

        {/* Date Selector */}
        <div className="flex items-center gap-2 bg-iron-900 border border-iron-800 p-1 rounded">
          <button onClick={() => handleOffsetDate(-1)} className="text-iron-400 hover:text-gold-500 p-2">
            <ChevronLeft size={18} />
          </button>
          <span className="font-display text-sm text-white px-3 font-semibold">
            {targetDate === new Date().toISOString().split('T')[0] 
              ? 'TODAY' 
              : new Date(targetDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
            }
          </span>
          <button onClick={() => handleOffsetDate(1)} className="text-iron-400 hover:text-gold-500 p-2">
            <ChevronRight size={18} />
          </button>
        </div>
      </div>

      {/* DUAL WORKSPACE: Left inputs/meters, Right trend graph */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* LEFT COLLUMN: Intakes log entry */}
        <div className="lg:col-span-6 flex flex-col gap-6">
          <div className="industrial-panel p-5 flex flex-col gap-5">
            
            <div className="flex items-center justify-between border-b border-iron-850 pb-3">
              <h2 className="text-xl font-display text-gold-500 tracking-wide flex items-center gap-2">
                <Apple size={18} />
                <span>NUTRITION MACROS DIARY</span>
              </h2>

              <button
                onClick={handleSaveNutrition}
                className="btn-gold py-1.5 px-4 text-xs font-bold flex items-center gap-1.5 shrink-0"
              >
                <Save size={13} />
                <span>SAVE LOG</span>
              </button>
            </div>

            {isSavedMsgVisible && (
              <div className="bg-emerald-500/15 border border-emerald-500 text-emerald-400 text-center py-2 text-xs uppercase tracking-wider font-bold animate-pulse">
                ✓ Intakes log updated successfully!
              </div>
            )}

            {/* Inputs list */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              
              <div className="flex flex-col bg-iron-950 p-3.5 border border-iron-850">
                <label className="text-[9px] text-iron-500 font-bold uppercase tracking-widest flex items-center gap-1">
                  <Flame size={10} className="text-gold-500" /> CALORIES (KCAL)
                </label>
                <input
                  type="number"
                  value={calories || ''}
                  onChange={(e) => setCalories(Number(e.target.value))}
                  className="bg-transparent text-2xl font-display font-semibold text-white mt-1 outline-none border-b border-transparent focus:border-gold-500 focus:text-gold-500 w-full"
                />
              </div>

              <div className="flex flex-col bg-iron-950 p-3.5 border border-iron-850">
                <label className="text-[9px] text-iron-500 font-bold uppercase tracking-widest flex items-center gap-1">
                  <Apple size={10} className="text-blood-500" /> PROTEIN (G)
                </label>
                <input
                  type="number"
                  value={protein || ''}
                  onChange={(e) => setProtein(Number(e.target.value))}
                  className="bg-transparent text-2xl font-display font-semibold text-white mt-1 outline-none border-b border-transparent focus:border-gold-500 focus:text-gold-500 w-full"
                />
              </div>

              <div className="flex flex-col bg-iron-950 p-3.5 border border-iron-850">
                <label className="text-[9px] text-iron-500 font-bold uppercase tracking-widest flex items-center gap-1">
                  <Droplet size={10} className="text-blue-500" /> WATER (ML)
                </label>
                <input
                  type="number"
                  value={water || ''}
                  onChange={(e) => setWater(Number(e.target.value))}
                  className="bg-transparent text-2xl font-display font-semibold text-white mt-1 outline-none border-b border-transparent focus:border-gold-500 focus:text-gold-500 w-full"
                />
              </div>

              <div className="flex flex-col bg-iron-950 p-3.5 border border-iron-850">
                <label className="text-[9px] text-iron-500 font-bold uppercase tracking-widest">CARBS (G)</label>
                <input
                  type="number"
                  value={carbs || ''}
                  onChange={(e) => setCarbs(Number(e.target.value))}
                  className="bg-transparent text-2xl font-display font-semibold text-white mt-1 outline-none border-b border-transparent focus:border-gold-500 focus:text-gold-500 w-full"
                />
              </div>

              <div className="flex flex-col bg-iron-950 p-3.5 border border-iron-850">
                <label className="text-[9px] text-iron-500 font-bold uppercase tracking-widest">FAT (G)</label>
                <input
                  type="number"
                  value={fat || ''}
                  onChange={(e) => setFat(Number(e.target.value))}
                  className="bg-transparent text-2xl font-display font-semibold text-white mt-1 outline-none border-b border-transparent focus:border-gold-500 focus:text-gold-500 w-full"
                />
              </div>

            </div>

            {/* Target Progress bars */}
            <div className="flex flex-col gap-3.5 border-t border-iron-850 pt-4">
              
              {/* Calorie Goal bar */}
              <div className="flex flex-col">
                <div className="flex justify-between text-xs text-iron-400 font-semibold mb-1">
                  <span>Calories Target ({calories} / {calTarget} kcal)</span>
                  <span className="text-gold-500 font-bold">{calPercent}%</span>
                </div>
                <div className="bg-iron-950 h-3 rounded overflow-hidden border border-iron-850">
                  <div className="bg-gold-500 h-full rounded transition-all duration-350" style={{ width: `${calPercent}%` }} />
                </div>
              </div>

              {/* Protein Goal bar */}
              <div className="flex flex-col">
                <div className="flex justify-between text-xs text-iron-400 font-semibold mb-1">
                  <span>Protein Target ({protein}g / {proTarget}g)</span>
                  <span className="text-blood-500 font-bold">{proPercent}%</span>
                </div>
                <div className="bg-iron-950 h-3 rounded overflow-hidden border border-iron-850">
                  <div className="bg-blood-500 h-full rounded transition-all duration-350" style={{ width: `${proPercent}%` }} />
                </div>
              </div>

              {/* Water Goal bar */}
              <div className="flex flex-col">
                <div className="flex justify-between text-xs text-iron-400 font-semibold mb-1">
                  <span>Hydration Target ({water} / 3000 ml)</span>
                  <span className="text-blue-500 font-bold">{waterPercent}%</span>
                </div>
                <div className="bg-iron-950 h-3 rounded overflow-hidden border border-iron-850">
                  <div className="bg-blue-500 h-full rounded transition-all duration-350" style={{ width: `${waterPercent}%` }} />
                </div>
              </div>

            </div>

          </div>

          {/* Quick macro triggers */}
          <div className="industrial-panel p-5 flex flex-col gap-4">
            <h3 className="text-lg font-display text-white tracking-wide border-b border-iron-850 pb-2 flex items-center gap-1.5">
              <Coffee size={15} className="text-gold-500" />
              <span>QUICK FUEL BOOSTERS</span>
            </h3>

            <div className="grid grid-cols-2 gap-3.5">
              <button
                onClick={() => handleQuickAdd(280, 25, 4, 2)}
                className="btn-iron py-3 text-xs border border-iron-800 text-gold-500 flex items-center justify-center gap-1.5"
              >
                <Plus size={12} />
                <span>WHEY SHAKE (+25G PRO)</span>
              </button>

              <button
                onClick={() => handleQuickAdd(650, 50, 60, 15)}
                className="btn-iron py-3 text-xs border border-iron-800 text-gold-500 flex items-center justify-center gap-1.5"
              >
                <Plus size={12} />
                <span>CHICKEN & RICE (+50G PRO)</span>
              </button>

              <button
                onClick={() => handleQuickAdd(850, 60, 0, 30)}
                className="btn-iron py-3 text-xs border border-iron-800 text-gold-500 flex items-center justify-center gap-1.5"
              >
                <Plus size={12} />
                <span>STEAK & EGGS (+60G PRO)</span>
              </button>

              <button
                onClick={() => handleQuickAdd(300, 30, 25, 5)}
                className="btn-iron py-3 text-xs border border-iron-800 text-gold-500 flex items-center justify-center gap-1.5"
              >
                <Plus size={12} />
                <span>TUNA CAN (+30G PRO)</span>
              </button>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Calories vs Weight Trend Chart */}
        <div className="lg:col-span-6 industrial-panel p-5 flex flex-col gap-4">
          <h2 className="text-xl font-display text-gold-500 tracking-wide border-b border-iron-850 pb-3 flex items-center gap-2">
            <Flame size={18} />
            <span>CALORIES VS WEIGHT TREND</span>
          </h2>

          <p className="text-[10px] text-iron-400 uppercase tracking-widest font-bold font-mono">
            Correlate daily caloric intake (bars) with morning body weight (line)
          </p>

          <div className="w-full h-80 min-h-[300px] mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={trendData} margin={{ top: 10, right: -25, left: -25, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1f1f1f" />
                <XAxis dataKey="date" stroke="#737373" fontSize={10} fontStyle="italic" />
                <YAxis yAxisId="left" stroke="#eab308" fontSize={10} label={{ value: 'Calories (kcal)', angle: -90, position: 'insideLeft', fill: '#eab308', offset: 10 }} />
                <YAxis yAxisId="right" orientation="right" stroke="#dc2626" fontSize={10} domain={['dataMin - 2', 'dataMax + 2']} label={{ value: 'Weight (kg)', angle: 90, position: 'insideRight', fill: '#dc2626', offset: 10 }} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0d0d0d', border: '1px solid #3f3f3f', color: '#fff' }}
                  itemStyle={{ fontSize: '11px' }}
                />
                <Legend wrapperStyle={{ fontSize: '10px', textTransform: 'uppercase' }} />
                <Bar yAxisId="left" dataKey="Calories" fill="#eab308" fillOpacity={0.15} stroke="#eab308" />
                <Line yAxisId="right" type="monotone" dataKey="Weight" stroke="#dc2626" strokeWidth={2} dot={{ r: 3, fill: '#0d0d0d' }} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

    </div>
  );
}
