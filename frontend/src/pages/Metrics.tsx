import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../store';
import { fetchMetrics, saveMetric, deleteMetric, fetchPhotos, savePhotoEntry, deletePhotoEntry } from '../store/slices/metricsSlice';
import PoseSlider from '../components/PoseSlider';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Scale, Camera, Trash2, Save, Plus, AlertCircle, Image as ImageIcon } from 'lucide-react';

export default function Metrics() {
  const dispatch = useDispatch<AppDispatch>();

  const user = useSelector((state: RootState) => state.auth.user);
  const metrics = useSelector((state: RootState) => state.metrics.metrics);
  const photos = useSelector((state: RootState) => state.metrics.photos);

  const [activeTab, setActiveTab] = useState<'metrics' | 'photos'>('metrics');

  // Metrics Form
  const [weight, setWeight] = useState('');
  const [bodyFat, setBodyFat] = useState('');
  const [waist, setWaist] = useState('');
  const [chest, setChest] = useState('');
  const [arm, setArm] = useState('');
  const [thigh, setThigh] = useState('');

  // Photos Form (Base64)
  const [frontPhoto, setFrontPhoto] = useState('');
  const [sidePhoto, setSidePhoto] = useState('');
  const [backPhoto, setBackPhoto] = useState('');
  const [photoDate, setPhotoDate] = useState(new Date().toISOString().split('T')[0]);

  // Comparison Slider selectors
  const [sliderPose, setSliderPose] = useState<'front' | 'side' | 'back'>('front');
  const [beforePhotoIdx, setBeforePhotoIdx] = useState(0);
  const [afterPhotoIdx, setAfterPhotoIdx] = useState(0);

  useEffect(() => {
    dispatch(fetchMetrics());
    dispatch(fetchPhotos());
  }, [dispatch]);

  // Convert uploaded image file to Base64 string
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, setter: (val: string) => void) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Check size < 2MB to keep Base64 size reasonable
    if (file.size > 2 * 1024 * 1024) {
      alert("Image must be smaller than 2MB for local storage storage limits.");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setter(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  // Submit metrics log
  const handleSaveMetrics = (e: React.FormEvent) => {
    e.preventDefault();
    if (!weight) return;

    dispatch(saveMetric({
      date: new Date().toISOString(),
      weight: Number(weight),
      bodyFat: Number(bodyFat) || 0,
      measurements: {
        waist: Number(waist) || 0,
        chest: Number(chest) || 0,
        arm: Number(arm) || 0,
        thigh: Number(thigh) || 0
      }
    })).then(() => {
      setWeight('');
      setBodyFat('');
      setWaist('');
      setChest('');
      setArm('');
      setThigh('');
    });
  };

  // Submit photos log
  const handleSavePhotos = (e: React.FormEvent) => {
    e.preventDefault();
    if (!frontPhoto && !sidePhoto && !backPhoto) {
      alert("Please upload at least one pose photo!");
      return;
    }

    dispatch(savePhotoEntry({
      date: photoDate,
      front: frontPhoto,
      side: sidePhoto,
      back: backPhoto
    })).then(() => {
      setFrontPhoto('');
      setSidePhoto('');
      setBackPhoto('');
    });
  };

  // Weight Loss math calculations
  const startWeight = metrics.length > 0 ? metrics[0].weight : 0;
  const currentWeight = metrics.length > 0 ? metrics[metrics.length - 1].weight : 0;
  const goalWeight = user?.weightTarget || 80;
  const totalLost = startWeight > 0 ? Math.round((startWeight - currentWeight) * 10) / 10 : 0;
  const remainingWeight = currentWeight > goalWeight ? Math.round((currentWeight - goalWeight) * 10) / 10 : 0;

  // Chart data formatting
  const getWeightChartData = () => {
    return metrics.map(m => ({
      date: new Date(m.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
      Weight: m.weight,
      'Body Fat %': m.bodyFat
    }));
  };

  const weightChartData = getWeightChartData();

  // Find images to show in before/after slider
  const getSliderImages = () => {
    if (photos.length === 0) return { before: '', after: '' };
    
    // Sort ascending by date for before/after ordering
    const sortedPhotos = [...photos].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    
    const beforeEntry = sortedPhotos[beforePhotoIdx] || sortedPhotos[0];
    const afterEntry = sortedPhotos[afterPhotoIdx] || sortedPhotos[sortedPhotos.length - 1];

    return {
      before: beforeEntry ? beforeEntry[sliderPose] : '',
      after: afterEntry ? afterEntry[sliderPose] : '',
      beforeDate: beforeEntry ? new Date(beforeEntry.date).toLocaleDateString() : '',
      afterDate: afterEntry ? new Date(afterEntry.date).toLocaleDateString() : ''
    };
  };

  const sliderImgs = getSliderImages();

  return (
    <div className="flex flex-col gap-6 select-none">
      
      {/* HEADER SECTION */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b-2 border-iron-850 pb-5">
        <div>
          <h1 className="text-4xl md:text-5xl font-display text-white tracking-wider">METRICS & PHOTOS</h1>
          <p className="text-xs text-iron-500 uppercase font-bold tracking-widest mt-1">
            Log your morning weight, tape measurements, upload poses, and visualize before/after progress
          </p>
        </div>

        {/* Tab Selection */}
        <div className="flex bg-iron-900 border border-iron-800 p-1 rounded">
          <button
            onClick={() => setActiveTab('metrics')}
            className={`px-4 py-2 font-display text-sm uppercase tracking-wider transition-colors rounded
              ${activeTab === 'metrics'
                ? 'bg-gold-500 text-iron-950 font-bold'
                : 'text-iron-400 hover:text-white'
              }`}
          >
            Body Metrics
          </button>
          <button
            onClick={() => setActiveTab('photos')}
            className={`px-4 py-2 font-display text-sm uppercase tracking-wider transition-colors rounded
              ${activeTab === 'photos'
                ? 'bg-gold-500 text-iron-950 font-bold'
                : 'text-iron-400 hover:text-white'
              }`}
          >
            Progress Photos
          </button>
        </div>
      </div>

      {/* TAB CONTENT 1: BODY METRICS */}
      {activeTab === 'metrics' && (
        <div className="flex flex-col gap-6">
          
          {/* WEIGHT LOSS DASHBOARD OVERVIEW */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-iron-900 border-2 border-gold-500 p-5 shadow-[0_0_15px_rgba(234,179,8,0.05)]">
            <div className="text-center border-r border-iron-850">
              <span className="text-[10px] text-iron-500 font-bold uppercase tracking-widest">STARTING WEIGHT</span>
              <p className="text-3xl font-display text-white mt-1">{startWeight || '--'} {user?.weightUnit}</p>
            </div>
            <div className="text-center border-r md:border-r border-iron-850">
              <span className="text-[10px] text-iron-500 font-bold uppercase tracking-widest">CURRENT WEIGHT</span>
              <p className="text-3xl font-display text-gold-500 mt-1">{currentWeight || '--'} {user?.weightUnit}</p>
            </div>
            <div className="text-center border-r border-iron-850">
              <span className="text-[10px] text-iron-500 font-bold uppercase tracking-widest">GOAL WEIGHT</span>
              <p className="text-3xl font-display text-white mt-1">{goalWeight} {user?.weightUnit}</p>
            </div>
            <div className="text-center">
              <span className="text-[10px] text-iron-500 font-bold uppercase tracking-widest">TOTAL LOST</span>
              <p className="text-3xl font-display text-blood-500 mt-1">
                {totalLost > 0 ? `-${totalLost} ${user?.weightUnit}` : `0 ${user?.weightUnit}`}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* LEFT CARD: Log Metrics Form */}
            <div className="lg:col-span-5 flex flex-col gap-6">
              <div className="industrial-panel p-5">
                <h2 className="text-xl font-display text-gold-500 tracking-wide border-b border-iron-850 pb-3 mb-4 flex items-center gap-2">
                  <Scale size={18} />
                  <span>LOG NEW METRICS</span>
                </h2>

                <form onSubmit={handleSaveMetrics} className="flex flex-col gap-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] uppercase font-bold tracking-widest text-iron-400 mb-1">Morning Weight</label>
                      <input
                        type="number"
                        step="0.1"
                        required
                        placeholder="e.g. 95.2"
                        value={weight}
                        onChange={(e) => setWeight(e.target.value)}
                        className="w-full bg-iron-950 border border-iron-850 focus:border-gold-500 text-iron-100 rounded px-3 py-2 outline-none font-sans text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase font-bold tracking-widest text-iron-400 mb-1">Body Fat %</label>
                      <input
                        type="number"
                        step="0.1"
                        placeholder="e.g. 14.5"
                        value={bodyFat}
                        onChange={(e) => setBodyFat(e.target.value)}
                        className="w-full bg-iron-950 border border-iron-850 focus:border-gold-500 text-iron-100 rounded px-3 py-2 outline-none font-sans text-sm"
                      />
                    </div>
                  </div>

                  <div className="border-t border-iron-850 pt-3">
                    <span className="block text-[10px] uppercase font-bold tracking-widest text-iron-500 mb-3">Tape Measurements (cm)</span>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[10px] uppercase font-bold tracking-widest text-iron-400 mb-1">Waist size</label>
                        <input
                          type="number"
                          placeholder="Waist"
                          value={waist}
                          onChange={(e) => setWaist(e.target.value)}
                          className="w-full bg-iron-950 border border-iron-850 focus:border-gold-500 text-iron-100 rounded px-3 py-2 outline-none font-sans text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] uppercase font-bold tracking-widest text-iron-400 mb-1">Chest size</label>
                        <input
                          type="number"
                          placeholder="Chest"
                          value={chest}
                          onChange={(e) => setChest(e.target.value)}
                          className="w-full bg-iron-950 border border-iron-850 focus:border-gold-500 text-iron-100 rounded px-3 py-2 outline-none font-sans text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] uppercase font-bold tracking-widest text-iron-400 mb-1">Arm size</label>
                        <input
                          type="number"
                          placeholder="Arm"
                          value={arm}
                          onChange={(e) => setArm(e.target.value)}
                          className="w-full bg-iron-950 border border-iron-850 focus:border-gold-500 text-iron-100 rounded px-3 py-2 outline-none font-sans text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] uppercase font-bold tracking-widest text-iron-400 mb-1">Thigh size</label>
                        <input
                          type="number"
                          placeholder="Thigh"
                          value={thigh}
                          onChange={(e) => setThigh(e.target.value)}
                          className="w-full bg-iron-950 border border-iron-850 focus:border-gold-500 text-iron-100 rounded px-3 py-2 outline-none font-sans text-sm"
                        />
                      </div>
                    </div>
                  </div>

                  <button type="submit" className="btn-gold w-full mt-2 font-bold py-2.5 flex items-center justify-center gap-2">
                    <Save size={15} />
                    <span>SAVE LOG ENTRY</span>
                  </button>
                </form>
              </div>
            </div>

            {/* RIGHT COLUMN: Progression Charts & History Logs */}
            <div className="lg:col-span-7 flex flex-col gap-6">
              
              {/* Trend Chart */}
              <div className="industrial-panel p-5">
                <h3 className="text-lg font-display text-white tracking-wide border-b border-iron-850 pb-2 mb-4">
                  BODY WEIGHT & FAT TREND
                </h3>
                
                {weightChartData.length === 0 ? (
                  <div className="py-20 text-center text-iron-500 italic text-sm">
                    No progression data. Log multiple weights to generate trend lines.
                  </div>
                ) : (
                  <div className="w-full h-64 min-h-[240px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={weightChartData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#1f1f1f" />
                        <XAxis dataKey="date" stroke="#737373" fontSize={10} fontStyle="italic" />
                        <YAxis stroke="#737373" fontSize={10} />
                        <Tooltip
                          contentStyle={{ backgroundColor: '#0d0d0d', border: '1px solid #3f3f3f', color: '#fff' }}
                          itemStyle={{ fontSize: '11px' }}
                        />
                        <Legend wrapperStyle={{ fontSize: '10px', textTransform: 'uppercase' }} />
                        <Line type="monotone" dataKey="Weight" stroke="#eab308" strokeWidth={2} dot={{ r: 3, fill: '#0d0d0d' }} />
                        <Line type="monotone" dataKey="Body Fat %" stroke="#dc2626" strokeWidth={1.5} dot={{ r: 3, fill: '#0d0d0d' }} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </div>

              {/* History list */}
              <div className="industrial-panel p-5 flex flex-col gap-4">
                <h3 className="text-lg font-display text-white tracking-wide border-b border-iron-850 pb-2">
                  METRICS HISTORY LOG
                </h3>

                <div className="overflow-y-auto max-h-[250px] pr-1 flex flex-col gap-2">
                  {metrics.length === 0 ? (
                    <div className="text-center py-12 text-iron-500 italic text-sm">
                      No measurements logged yet.
                    </div>
                  ) : (
                    [...metrics].reverse().map((m) => (
                      <div key={m._id} className="bg-iron-950 border border-iron-850 p-3 flex justify-between items-center">
                        <div className="flex flex-col">
                          <span className="font-mono text-xs text-gold-500 font-bold">
                            {new Date(m.date).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
                          </span>
                          <span className="text-sm text-white font-semibold mt-1">
                            Weight: {m.weight}kg • BF: {m.bodyFat || 0}%
                          </span>
                          {(m.measurements.waist > 0 || m.measurements.chest > 0 || m.measurements.arm > 0 || m.measurements.thigh > 0) && (
                            <span className="text-[10px] text-iron-400 mt-1 italic leading-relaxed">
                              Sizes (cm) — Waist: {m.measurements.waist || '--'}, Chest: {m.measurements.chest || '--'}, Arm: {m.measurements.arm || '--'}, Thigh: {m.measurements.thigh || '--'}
                            </span>
                          )}
                        </div>

                        <button
                          onClick={() => dispatch(deleteMetric(m._id!))}
                          className="text-iron-600 hover:text-blood-500 transition-colors p-1.5"
                          title="Delete Log"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>

            </div>

          </div>

        </div>
      )}

      {/* TAB CONTENT 2: PROGRESS PHOTOS */}
      {activeTab === 'photos' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* LEFT COLUMN: Upload & Library List */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            
            {/* Upload Poses Form */}
            <div className="industrial-panel p-5">
              <h2 className="text-xl font-display text-gold-500 tracking-wide border-b border-iron-850 pb-3 mb-4 flex items-center gap-2">
                <Camera size={18} />
                <span>UPLOAD PROGRESS POSES</span>
              </h2>

              <form onSubmit={handleSavePhotos} className="flex flex-col gap-4">
                <div>
                  <label className="block text-[10px] uppercase font-bold tracking-widest text-iron-500 mb-1">POSING DATE</label>
                  <input
                    type="date"
                    required
                    value={photoDate}
                    onChange={(e) => setPhotoDate(e.target.value)}
                    className="w-full bg-iron-950 border border-iron-850 text-iron-100 rounded px-3 py-2 outline-none font-sans text-sm"
                  />
                </div>

                {/* Front Pose upload */}
                <div>
                  <label className="block text-[10px] uppercase font-bold tracking-widest text-iron-400 mb-1">FRONT POSE (Double Bicep / Relaxed)</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleFileChange(e, setFrontPhoto)}
                    className="w-full text-xs text-iron-400 bg-iron-950 p-2 border border-iron-850 rounded outline-none"
                  />
                  {frontPhoto && <img src={frontPhoto} alt="front" className="h-14 object-cover mt-2 border border-iron-800 rounded" />}
                </div>

                {/* Side Pose upload */}
                <div>
                  <label className="block text-[10px] uppercase font-bold tracking-widest text-iron-400 mb-1">SIDE POSE (Chest / Tricep)</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleFileChange(e, setSidePhoto)}
                    className="w-full text-xs text-iron-400 bg-iron-950 p-2 border border-iron-850 rounded outline-none"
                  />
                  {sidePhoto && <img src={sidePhoto} alt="side" className="h-14 object-cover mt-2 border border-iron-800 rounded" />}
                </div>

                {/* Back Pose upload */}
                <div>
                  <label className="block text-[10px] uppercase font-bold tracking-widest text-iron-400 mb-1">BACK POSE (Lat Spread / Double Bicep)</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleFileChange(e, setBackPhoto)}
                    className="w-full text-xs text-iron-400 bg-iron-950 p-2 border border-iron-850 rounded outline-none"
                  />
                  {backPhoto && <img src={backPhoto} alt="back" className="h-14 object-cover mt-2 border border-iron-800 rounded" />}
                </div>

                <button type="submit" className="btn-gold w-full mt-2 font-bold py-2.5 flex items-center justify-center gap-2">
                  <Plus size={15} />
                  <span>UPLOAD PHOTOS ENTRY</span>
                </button>
              </form>
            </div>

            {/* Photos List */}
            <div className="industrial-panel p-5 flex flex-col gap-3">
              <h3 className="text-lg font-display text-white tracking-wide border-b border-iron-850 pb-2">
                UPLOADED GALLERY LOGS
              </h3>

              <div className="overflow-y-auto max-h-[300px] pr-1 flex flex-col gap-2">
                {photos.length === 0 ? (
                  <div className="text-center py-12 text-iron-500 italic text-sm">
                    No pose photos uploaded yet.
                  </div>
                ) : (
                  photos.map((p) => (
                    <div key={p._id} className="bg-iron-950 border border-iron-850 p-3 flex justify-between items-center">
                      <div className="flex flex-col">
                        <span className="font-mono text-xs text-gold-500 font-bold">
                          {new Date(p.date).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
                        </span>
                        <div className="flex gap-2 mt-2">
                          {p.front && <span className="text-[9px] bg-iron-900 border border-iron-800 px-1.5 py-0.5 text-iron-400 font-bold uppercase">Front</span>}
                          {p.side && <span className="text-[9px] bg-iron-900 border border-iron-800 px-1.5 py-0.5 text-iron-400 font-bold uppercase">Side</span>}
                          {p.back && <span className="text-[9px] bg-iron-900 border border-iron-800 px-1.5 py-0.5 text-iron-400 font-bold uppercase">Back</span>}
                        </div>
                      </div>

                      <button
                        onClick={() => dispatch(deletePhotoEntry(p._id!))}
                        className="text-iron-600 hover:text-blood-500 transition-colors p-1.5"
                        title="Delete Entry"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>

          </div>

          {/* RIGHT COLUMN: Before/After Slider Visualizer */}
          <div className="lg:col-span-7 industrial-panel p-5 flex flex-col gap-4">
            <h2 className="text-xl font-display text-gold-500 tracking-wide border-b border-iron-850 pb-3 flex items-center gap-2">
              <ImageIcon size={18} />
              <span>BEFORE/AFTER POSE COMPARER</span>
            </h2>

            {photos.length < 2 ? (
              <div className="py-24 text-center text-iron-500 italic text-sm bg-iron-950/20 border border-dashed border-iron-850 rounded flex flex-col items-center justify-center p-6 gap-2">
                <AlertCircle size={32} className="text-iron-700" />
                <span>Before/After slider visualizer requires uploading at least 2 photos entries on different dates.</span>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-5">
                
                {/* Configuration Controls */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 w-full bg-iron-950 p-3.5 border border-iron-850">
                  
                  {/* Select Pose Type */}
                  <div className="flex flex-col gap-1">
                    <label className="text-[9px] text-iron-500 font-bold uppercase tracking-widest">POSE TYPE:</label>
                    <select
                      value={sliderPose}
                      onChange={(e) => setSliderPose(e.target.value as any)}
                      className="bg-iron-900 border border-iron-800 text-xs text-iron-100 p-2 outline-none rounded font-sans cursor-pointer"
                    >
                      <option value="front">Front Pose</option>
                      <option value="side">Side Pose</option>
                      <option value="back">Back Pose</option>
                    </select>
                  </div>

                  {/* Select Before Date */}
                  <div className="flex flex-col gap-1">
                    <label className="text-[9px] text-iron-500 font-bold uppercase tracking-widest">BEFORE DATE:</label>
                    <select
                      value={beforePhotoIdx}
                      onChange={(e) => setBeforePhotoIdx(Number(e.target.value))}
                      className="bg-iron-900 border border-iron-800 text-xs text-iron-100 p-2 outline-none rounded font-sans cursor-pointer"
                    >
                      {[...photos].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()).map((p, idx) => (
                        <option key={idx} value={idx}>
                          {new Date(p.date).toLocaleDateString()}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Select After Date */}
                  <div className="flex flex-col gap-1">
                    <label className="text-[9px] text-iron-500 font-bold uppercase tracking-widest">AFTER DATE:</label>
                    <select
                      value={afterPhotoIdx}
                      onChange={(e) => setAfterPhotoIdx(Number(e.target.value))}
                      className="bg-iron-900 border border-iron-800 text-xs text-iron-100 p-2 outline-none rounded font-sans cursor-pointer"
                    >
                      {[...photos].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()).map((p, idx) => (
                        <option key={idx} value={idx}>
                          {new Date(p.date).toLocaleDateString()}
                        </option>
                      ))}
                    </select>
                  </div>

                </div>

                {/* The Slider Canvas */}
                {sliderImgs.before && sliderImgs.after ? (
                  <div className="flex flex-col items-center gap-2 w-full">
                    <PoseSlider
                      beforeImg={sliderImgs.before}
                      afterImg={sliderImgs.after}
                      beforeLabel={`Before (${sliderImgs.beforeDate})`}
                      afterLabel={`After (${sliderImgs.afterDate})`}
                    />
                    <p className="text-[10px] text-iron-500 uppercase font-bold tracking-widest mt-1 italic">
                      Drag the gold slider bar to compare details
                    </p>
                  </div>
                ) : (
                  <div className="py-20 text-center text-iron-500 italic text-sm border border-dashed border-iron-850 w-full rounded">
                    Selected dates do not contain photos for the "{sliderPose}" pose. Upload photos for this pose on these dates.
                  </div>
                )}

              </div>
            )}
          </div>

        </div>
      )}

    </div>
  );
}
