/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { GoogleGenAI } from "@google/genai";
import { 
  Activity, 
  Utensils, 
  Moon, 
  Droplets, 
  Brain, 
  Zap, 
  Target, 
  BookOpen,
  Sparkles,
  RefreshCw,
  Info,
  ChevronUp
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import Markdown from 'react-markdown';
import HealthWheel from './components/HealthWheel';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

interface Category {
  name: string;
  icon: React.ReactNode;
  value: number;
  target: number;
  description: string;
}

const INITIAL_CATEGORIES: Category[] = [
  { name: '饮食营养', icon: <Utensils size={18} />, value: 5, target: 8, description: '食物质量、平衡、分量控制' },
  { name: '运动锻炼', icon: <Activity size={18} />, value: 4, target: 7, description: '频率、强度、多样性' },
  { name: '睡眠质量', icon: <Moon size={18} />, value: 6, target: 9, description: '时长、深度、规律性' },
  { name: '水分补充', icon: <Droplets size={18} />, value: 5, target: 9, description: '每日饮水量' },
  { name: '压力管理', icon: <Brain size={18} />, value: 4, target: 8, description: '心理负荷、放松技巧' },
  { name: '习惯坚持', icon: <Zap size={18} />, value: 3, target: 8, description: '计划执行力、稳定性' },
  { name: '心态建设', icon: <Target size={18} />, value: 5, target: 9, description: '与食物/身体的关系' },
  { name: '知识储备', icon: <BookOpen size={18} />, value: 4, target: 8, description: '对健康/减重的理解' },
];

export default function App() {
  const [categories, setCategories] = useState<Category[]>(INITIAL_CATEGORIES);
  const [isGenerating, setIsGenerating] = useState(false);
  const [plan, setPlan] = useState<string | null>(null);
  const [showIntro, setShowIntro] = useState(true);

  const handleValueChange = (index: number, type: 'value' | 'target', newValue: number) => {
    const updated = [...categories];
    updated[index] = { ...updated[index], [type]: Math.min(10, Math.max(1, newValue)) };
    setCategories(updated);
  };

  const generatePlan = async () => {
    setIsGenerating(true);
    setPlan(null);
    
    try {
      const dataStr = categories.map(c => `${c.name}: 当前${c.value}/10, 目标${c.target}/10`).join('\n');
      
      const prompt = `
        你是一位专业的健康管理教练和营养师。
        用户使用了“健康平衡轮”工具对自己的健康现状进行了评估。
        
        以下是用户的评估数据：
        ${dataStr}
        
        请基于这些数据，生成一个清晰、可执行的健康/减肥计划。
        要求：
        1. 分析现状：指出目前最薄弱的环节（差距最大的）。
        2. 设定优先级：建议用户先从哪1-2个领域入手。
        3. 具体的行动方案：为每个领域提供3个非常具体的“微习惯”或行动建议（例如：不要只说“多喝水”，要说“每天早上起床先喝300ml温水”）。
        4. 心理激励：给用户一段鼓励的话。
        
        请使用Markdown格式，语言要专业、亲切且具有启发性。
      `;

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
      });

      setPlan(response.text || "生成失败，请重试。");
    } catch (error) {
      console.error("Error generating plan:", error);
      setPlan("生成计划时出错，请检查网络连接。");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F9FAFB] text-gray-900 font-sans selection:bg-blue-100">
      {/* Header */}
      <header className="bg-white border-b border-gray-100 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white">
              <Sparkles size={18} />
            </div>
            <h1 className="font-bold text-lg tracking-tight">健康平衡轮</h1>
          </div>
          <button 
            onClick={() => setShowIntro(!showIntro)}
            className="text-gray-500 hover:text-gray-700 transition-colors"
          >
            <Info size={20} />
          </button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8">
        <AnimatePresence>
          {showIntro && (
            <motion.div 
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="bg-blue-50 border border-blue-100 rounded-2xl p-6 mb-8 relative"
            >
              <button 
                onClick={() => setShowIntro(false)}
                className="absolute top-4 right-4 text-blue-400 hover:text-blue-600"
              >
                <ChevronUp size={20} />
              </button>
              <h2 className="text-blue-800 font-bold mb-2 flex items-center gap-2">
                什么是健康平衡轮？
              </h2>
              <p className="text-blue-700 text-sm leading-relaxed">
                这是一个视觉化的自我评估工具。通过对健康管理的8个核心维度进行打分，你可以直观地看到自己现状（红色区域）与理想状态（蓝色虚线）之间的差距。
                <br />
                <strong>操作指南：</strong> 在下方列表中调整你的“当前评分”和“目标评分”，观察图表变化，然后点击“生成行动计划”。
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left: Wheel Visualization */}
          <div className="lg:col-span-5 space-y-6">
            <div className="sticky top-24">
              <HealthWheel 
                categories={categories} 
                onValueChange={handleValueChange}
              />
              <div className="mt-6 flex justify-center gap-6 text-xs font-medium">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-red-400 rounded-full"></div>
                  <span className="text-gray-600">当前现状</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 border-2 border-blue-400 border-dashed rounded-full"></div>
                  <span className="text-gray-600">理想目标</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Controls & Plan */}
          <div className="lg:col-span-7 space-y-8">
            <section className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
              <h3 className="font-bold text-gray-800 mb-6 flex items-center gap-2">
                <Activity size={18} className="text-blue-600" />
                维度评估
              </h3>
              <div className="space-y-6">
                {categories.map((cat, idx) => (
                  <div key={cat.name} className="group">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span className="p-1.5 bg-gray-50 rounded-lg text-gray-600 group-hover:bg-blue-50 group-hover:text-blue-600 transition-colors">
                          {cat.icon}
                        </span>
                        <div>
                          <span className="font-semibold text-sm">{cat.name}</span>
                          <p className="text-[10px] text-gray-400">{cat.description}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4 text-xs font-mono">
                        <div className="flex flex-col items-end">
                          <span className="text-gray-400 uppercase text-[9px]">当前</span>
                          <span className="text-red-500 font-bold">{cat.value}</span>
                        </div>
                        <div className="flex flex-col items-end">
                          <span className="text-gray-400 uppercase text-[9px]">目标</span>
                          <span className="text-blue-500 font-bold">{cat.target}</span>
                        </div>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <input 
                          type="range" min="1" max="10" step="1"
                          value={cat.value}
                          onChange={(e) => handleValueChange(idx, 'value', parseInt(e.target.value))}
                          className="w-full h-1.5 bg-gray-100 rounded-lg appearance-none cursor-pointer accent-red-500"
                        />
                      </div>
                      <div className="space-y-1">
                        <input 
                          type="range" min="1" max="10" step="1"
                          value={cat.target}
                          onChange={(e) => handleValueChange(idx, 'target', parseInt(e.target.value))}
                          className="w-full h-1.5 bg-gray-100 rounded-lg appearance-none cursor-pointer accent-blue-500"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <button 
                onClick={generatePlan}
                disabled={isGenerating}
                className={`w-full mt-8 py-4 rounded-xl font-bold flex items-center justify-center gap-2 transition-all shadow-lg shadow-blue-100 ${
                  isGenerating 
                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed' 
                  : 'bg-blue-600 text-white hover:bg-blue-700 active:scale-[0.98]'
                }`}
              >
                {isGenerating ? (
                  <>
                    <RefreshCw size={18} className="animate-spin" />
                    正在制定专属计划...
                  </>
                ) : (
                  <>
                    <Sparkles size={18} />
                    生成行动计划
                  </>
                )}
              </button>
            </section>

            {/* Plan Result */}
            <AnimatePresence>
              {plan && (
                <motion.section 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100 relative overflow-hidden"
                >
                  <div className="absolute top-0 left-0 w-1 h-full bg-blue-600"></div>
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="font-bold text-xl text-gray-800 flex items-center gap-2">
                      <Sparkles size={20} className="text-blue-600" />
                      你的专属健康跃迁计划
                    </h3>
                  </div>
                  <div className="prose prose-sm prose-blue max-w-none text-gray-600 leading-relaxed">
                    <Markdown>{plan}</Markdown>
                  </div>
                </motion.section>
              )}
            </AnimatePresence>
          </div>
        </div>
      </main>

      <footer className="max-w-5xl mx-auto px-4 py-12 border-t border-gray-100 text-center">
        <p className="text-gray-400 text-xs">
          © 2026 健康平衡轮 · 让模糊的愿望变为清晰的行动
        </p>
      </footer>
    </div>
  );
}

