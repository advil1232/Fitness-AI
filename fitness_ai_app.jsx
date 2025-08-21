import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { motion } from "framer-motion";
import { Dumbbell, Salad, BarChart, Loader2, ClipboardCheck, Sparkles } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

export default function FitnessAI() {
  const [goal, setGoal] = useState("");
  const [plan, setPlan] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState<{ date: string; weight: string; notes: string }[]>([]);
  const [weight, setWeight] = useState("");
  const [notes, setNotes] = useState("");
  const [insight, setInsight] = useState<string | null>(null);

  const generatePlan = async () => {
    if (!goal) return;
    setLoading(true);
    setPlan(null);

    try {
      const response = await fetch("/api/generatePlan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ goal }),
      });

      const data = await response.json();
      setPlan(data.plan || "Your custom AI plan will appear here.");
    } catch (error) {
      console.error(error);
      setPlan("⚠️ Error fetching AI plan. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Split workout and nutrition sections if possible
  const getSections = (text: string) => {
    const parts = text.split(/\d\.\s/).filter(Boolean);
    let workout = parts.find((p) => p.toLowerCase().includes("workout")) || "";
    let nutrition = parts.find((p) => p.toLowerCase().includes("nutrition")) || "";
    return { workout, nutrition };
  };

  const sections = plan ? getSections(plan) : { workout: "", nutrition: "" };

  const logProgress = () => {
    if (!weight && !notes) return;
    const entry = {
      date: new Date().toLocaleDateString(),
      weight,
      notes,
    };
    const updated = [entry, ...progress];
    setProgress(updated);
    setWeight("");
    setNotes("");
  };

  // Prepare chart data
  const chartData = progress
    .map((entry) => ({
      name: entry.date,
      weight: parseFloat(entry.weight) || null,
    }))
    .filter((entry) => entry.weight !== null)
    .reverse();

  // Generate simple AI-like insights locally
  useEffect(() => {
    if (progress.length < 2) return;

    const weights = progress
      .map((p) => parseFloat(p.weight))
      .filter((w) => !isNaN(w));

    if (weights.length < 2) return;

    const latest = weights[0];
    const earliest = weights[weights.length - 1];
    const diff = latest - earliest;

    if (diff < 0) {
      setInsight(`🔥 Great job! You’ve lost ${Math.abs(diff).toFixed(1)} kg since you started logging.`);
    } else if (diff > 0) {
      setInsight(`💪 You’ve gained ${diff.toFixed(1)} kg. If strength is your goal, that’s progress!`);
    } else {
      setInsight("📈 Your weight has stayed consistent — consistency is key!");
    }
  }, [progress]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 to-black flex flex-col items-center p-6 text-white">
      <motion.h1 
        initial={{ opacity: 0, y: -20 }} 
        animate={{ opacity: 1, y: 0 }} 
        className="text-4xl font-bold mb-6 text-center"
      >
        Fitness AI 🏋️‍♂️
      </motion.h1>

      <Card className="w-full max-w-md bg-gray-800 text-white shadow-xl rounded-2xl mb-6">
        <CardContent className="flex flex-col gap-4 p-6">
          <h2 className="text-xl font-semibold flex items-center gap-2">
            <Dumbbell className="w-6 h-6" /> Enter Your Goal
          </h2>
          <select
            className="bg-gray-700 p-2 rounded-lg text-white"
            onChange={(e) => setGoal(e.target.value)}
            defaultValue=""
          >
            <option value="" disabled>Select a goal</option>
            <option value="strength">Build Strength</option>
            <option value="cardio">Improve Cardio</option>
            <option value="weightloss">Lose Weight</option>
            <option value="endurance">Boost Endurance</option>
          </select>

          <Button onClick={generatePlan} className="bg-green-500 hover:bg-green-600 rounded-xl" disabled={loading}>
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Generate Plan"}
          </Button>

          {plan && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-4 space-y-4"
            >
              {sections.workout && (
                <div className="p-4 bg-gray-700 rounded-xl">
                  <h3 className="text-lg font-semibold flex items-center gap-2 mb-2">
                    <BarChart className="w-5 h-5" /> Workout Plan
                  </h3>
                  <p className="whitespace-pre-line">{sections.workout}</p>
                </div>
              )}

              {sections.nutrition && (
                <div className="p-4 bg-gray-700 rounded-xl">
                  <h3 className="text-lg font-semibold flex items-center gap-2 mb-2">
                    <Salad className="w-5 h-5" /> Nutrition Guide
                  </h3>
                  <p className="whitespace-pre-line">{sections.nutrition}</p>
                </div>
              )}
            </motion.div>
          )}
        </CardContent>
      </Card>

      {/* Progress Tracking Section */}
      <Card className="w-full max-w-md bg-gray-800 text-white shadow-xl rounded-2xl">
        <CardContent className="flex flex-col gap-4 p-6">
          <h2 className="text-xl font-semibold flex items-center gap-2">
            <ClipboardCheck className="w-6 h-6" /> Track Your Progress
          </h2>

          <Input
            type="text"
            placeholder="Enter weight (kg/lbs)"
            value={weight}
            onChange={(e) => setWeight(e.target.value)}
            className="bg-gray-700 text-white"
          />

          <Input
            type="text"
            placeholder="Workout or meal notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="bg-gray-700 text-white"
          />

          <Button onClick={logProgress} className="bg-blue-500 hover:bg-blue-600 rounded-xl">
            Save Progress
          </Button>

          {insight && (
            <div className="mt-4 p-4 bg-green-700 rounded-xl flex items-center gap-2">
              <Sparkles className="w-5 h-5" />
              <p>{insight}</p>
            </div>
          )}

          {progress.length > 0 && (
            <div className="mt-6 space-y-6">
              {/* Chart */}
              <div className="h-64 bg-gray-900 rounded-xl p-3">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#444" />
                    <XAxis dataKey="name" stroke="#aaa" />
                    <YAxis stroke="#aaa" />
                    <Tooltip />
                    <Line type="monotone" dataKey="weight" stroke="#22c55e" strokeWidth={2} dot={{ r: 4 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              {/* Logs */}
              <div className="space-y-2">
                {progress.map((entry, idx) => (
                  <div key={idx} className="p-3 bg-gray-700 rounded-xl">
                    <p className="text-sm text-gray-300">{entry.date}</p>
                    <p className="font-semibold">Weight: {entry.weight}</p>
                    <p className="text-gray-300">Notes: {entry.notes}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
