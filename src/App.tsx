import React, { useState, useEffect, useRef } from 'react';
import { motion, useScroll, useTransform, useSpring, useInView, AnimatePresence } from 'framer-motion';
import { ComposableMap, Geographies, Geography, Marker } from 'react-simple-maps';
import { 
  Globe, Zap, Leaf, Activity, ChevronRight, ArrowRight, Sparkles, 
  Send, Cpu, ShieldCheck, BarChart3, Factory, Sun, Wind, Battery, 
  Droplet, Menu, X
} from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

// --- Utility ---
function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// --- Components ---

// 1. Magnetic Effect Wrapper
const Magnetic = ({ children, className }: { children: React.ReactElement, className?: string }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState({ x: 0, y: 0 });

  const handleMouse = (e: React.MouseEvent<HTMLDivElement>) => {
    const { clientX, clientY } = e;
    const { height, width, left, top } = ref.current!.getBoundingClientRect();
    const middleX = clientX - (left + width / 2);
    const middleY = clientY - (top + height / 2);
    setPosition({ x: middleX * 0.2, y: middleY * 0.2 });
  };

  const reset = () => {
    setPosition({ x: 0, y: 0 });
  };

  const { x, y } = position;
  return (
    <motion.div
      className={className}
      ref={ref}
      onMouseMove={handleMouse}
      onMouseLeave={reset}
      animate={{ x, y }}
      transition={{ type: "spring", stiffness: 150, damping: 15, mass: 0.1 }}
    >
      {children}
    </motion.div>
  );
};

// 2. Animated Counter
const AnimatedCounter = ({ value, suffix = "", prefix = "" }: { value: number, suffix?: string, prefix?: string }) => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    if (isInView) {
      let start = 0;
      const end = value;
      const duration = 2000;
      const incrementTime = (duration / end) * 10;
      
      const timer = setInterval(() => {
        start += Math.ceil(end / 50);
        if (start >= end) {
          setDisplayValue(end);
          clearInterval(timer);
        } else {
          setDisplayValue(start);
        }
      }, incrementTime);
      return () => clearInterval(timer);
    }
  }, [isInView, value]);

  return (
    <span ref={ref} className="tabular-nums">
      {prefix}{displayValue}{suffix}
    </span>
  );
};

// 3. Scroll Reveal Wrapper
const Reveal = ({ children, delay = 0, className }: { children: React.ReactNode, delay?: number, className?: string }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-100px" }}
      transition={{ duration: 0.8, delay, ease: [0.16, 1, 0.3, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

// --- Sections ---

const Navbar = () => {
  const { scrollY } = useScroll();
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    return scrollY.on("change", (latest) => {
      setIsScrolled(latest > 50);
    });
  }, [scrollY]);

  return (
    <motion.nav
      className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-all duration-500 border-b border-transparent",
        isScrolled ? "bg-[#0A0A0A]/80 backdrop-blur-xl border-white/10 py-4" : "bg-transparent py-6"
      )}
    >
      <div className="max-w-7xl mx-auto px-6 md:px-12 flex items-center justify-between">
        <Magnetic>
          <a href="#" className="flex items-center gap-2 group">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#0066FF] to-[#00E5FF] flex items-center justify-center text-white font-bold tracking-tighter">
              AE
            </div>
            <motion.div 
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: isScrolled ? "auto" : 0, opacity: isScrolled ? 1 : 0 }}
              className="overflow-hidden whitespace-nowrap"
            >
              <span className="text-white font-light tracking-widest ml-3 text-sm">
                AethraVolt <span className="text-white/40 mx-2">|</span> 合擎源动
              </span>
            </motion.div>
          </a>
        </Magnetic>

        <div className="hidden md:flex items-center gap-8">
          {['首页', '产品中心', '案例中心', '关于我们'].map((item, i) => (
            <Magnetic key={i}>
              <a href={`#${item}`} className="text-sm font-light text-white/70 hover:text-white transition-colors">
                {item}
              </a>
            </Magnetic>
          ))}
          <div className="w-px h-4 bg-white/20" />
          <select className="bg-transparent text-white/70 text-sm font-light outline-none cursor-pointer hover:text-white transition-colors appearance-none">
            <option value="zh" className="bg-[#0A0A0A]">ZH</option>
            <option value="en" className="bg-[#0A0A0A]">EN</option>
            <option value="th" className="bg-[#0A0A0A]">TH</option>
            <option value="vi" className="bg-[#0A0A0A]">VI</option>
            <option value="de" className="bg-[#0A0A0A]">DE</option>
          </select>
        </div>

        <button className="md:hidden text-white" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
          {mobileMenuOpen ? <X /> : <Menu />}
        </button>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-[#0A0A0A]/95 backdrop-blur-xl border-b border-white/10 overflow-hidden"
          >
            <div className="px-6 py-4 flex flex-col gap-4">
              {['首页', '产品中心', '案例中心', '关于我们'].map((item, i) => (
                <a key={i} href={`#${item}`} className="text-sm font-light text-white/70 hover:text-white py-2" onClick={() => setMobileMenuOpen(false)}>
                  {item}
                </a>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
};

const Hero = () => {
  return (
    <section id="首页" className="relative h-screen flex items-center justify-center overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 z-0">
        <img 
          src="https://picsum.photos/seed/megapack/1920/1080" 
          alt="Large-Scale Energy Storage" 
          className="w-full h-full object-cover"
          referrerPolicy="no-referrer"
        />
        {/* Lighter overlay at the top to match the screenshot's clear sky, fading to dark at the bottom to blend with the next section */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-black/10 to-[#0A0A0A]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(0,102,255,0.1)_0%,transparent_60%)]" />
      </div>

      <div className="relative z-10 text-center px-6 max-w-5xl mx-auto mt-20">
        <Reveal>
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-white/10 bg-white/5 backdrop-blur-md mb-8">
            <Sparkles className="w-4 h-4 text-[#00E5FF]" />
            <span className="text-xs font-light tracking-widest text-white/80 uppercase">AI-Driven Energy Autonomy</span>
          </div>
        </Reveal>
        
        <Reveal delay={0.1}>
          <h1 className="text-5xl md:text-7xl lg:text-8xl font-thin text-white tracking-tight leading-[1.1] mb-6">
            智启能源 <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#0066FF] to-[#00E5FF]">·</span> 绿擎未来
          </h1>
        </Reveal>
        
        <Reveal delay={0.2}>
          <p className="text-lg md:text-2xl font-light text-white/60 mb-12 max-w-3xl mx-auto">
            AI+能源驱动的“零碳新质生产力”运营商
          </p>
        </Reveal>

        <Reveal delay={0.3}>
          <Magnetic>
            <button className="group relative inline-flex items-center justify-center gap-3 px-8 py-4 bg-white text-black rounded-full overflow-hidden transition-transform hover:scale-105">
              <div className="absolute inset-0 bg-gradient-to-r from-[#0066FF] to-[#00E5FF] opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              <span className="relative z-10 font-medium tracking-wide group-hover:text-white transition-colors duration-500">探索零碳方案</span>
              <ArrowRight className="relative z-10 w-4 h-4 group-hover:text-white transition-colors duration-500 group-hover:translate-x-1" />
              
              {/* Breathing glow effect */}
              <div className="absolute -inset-1 bg-gradient-to-r from-[#0066FF] to-[#00E5FF] rounded-full blur opacity-30 group-hover:opacity-60 animate-pulse transition-opacity duration-500 -z-10" />
            </button>
          </Magnetic>
        </Reveal>
      </div>

      {/* Scroll Indicator */}
      <motion.div 
        className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
        animate={{ y: [0, 10, 0] }}
        transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
      >
        <span className="text-[10px] font-light tracking-widest text-white/40 uppercase">Scroll</span>
        <div className="w-px h-12 bg-gradient-to-b from-white/40 to-transparent" />
      </motion.div>
    </section>
  );
};

const ProductCenter = () => {
  const brands = [
    {
      name: "Aethra·臻电™",
      desc: "主动式电能治理",
      features: ["三相平衡", "谐波抑制", "毫秒级响应"],
      icon: <Zap className="w-6 h-6 text-[#00E5FF]" />
    },
    {
      name: "Aethra·驭能™",
      desc: "AI 驱动能源自动驾驶",
      features: ["源网荷储协同", "AI 削峰填谷", "VPP 收益"],
      icon: <Cpu className="w-6 h-6 text-[#0066FF]" />
    },
    {
      name: "Aethra·绿擎™",
      desc: "碳管理与 ESG 合规",
      features: ["碳足迹追踪", "CBAM 合规报告", "全生命周期LCA"],
      icon: <Leaf className="w-6 h-6 text-emerald-400" />
    }
  ];

  const dimensions = [
    "科学算碳", "源头减碳", "过程脱碳", "智能控碳", "协同降碳", "抵消披露"
  ];

  return (
    <section id="产品中心" className="py-32 relative bg-[#0A0A0A]">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        <Reveal>
          <h2 className="text-3xl md:text-5xl font-thin text-white mb-4">AethraCore <span className="text-[#0066FF]">能源中枢</span></h2>
          <p className="text-white/50 font-light max-w-2xl mb-16">以 AI 大模型为核心，驱动“端-边-云”架构，重构区域能源体系。</p>
        </Reveal>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-24">
          {brands.map((brand, i) => (
            <Reveal key={i} delay={i * 0.1}>
              <div className="group relative p-8 rounded-3xl bg-white/[0.02] border border-white/5 hover:bg-white/[0.04] transition-colors overflow-hidden">
                <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:opacity-20 transition-opacity group-hover:scale-110 duration-500">
                  {brand.icon}
                </div>
                <div className="mb-6 inline-flex p-3 rounded-2xl bg-white/5 border border-white/10">
                  {brand.icon}
                </div>
                <h3 className="text-xl font-medium text-white mb-2">{brand.name}</h3>
                <p className="text-sm text-white/50 font-light mb-8">{brand.desc}</p>
                <ul className="space-y-3">
                  {brand.features.map((feat, j) => (
                    <li key={j} className="flex items-center gap-3 text-sm font-light text-white/70">
                      <div className="w-1.5 h-1.5 rounded-full bg-[#0066FF]" />
                      {feat}
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal>
          <div className="p-10 rounded-3xl bg-gradient-to-br from-white/[0.05] to-transparent border border-white/10">
            <h3 className="text-xl font-medium text-white mb-8 text-center">六维建设体系</h3>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {dimensions.map((dim, i) => (
                <div key={i} className="flex flex-col items-center justify-center p-6 rounded-2xl bg-white/[0.02] border border-white/5 hover:border-[#0066FF]/30 transition-colors">
                  <div className="text-[#00E5FF] font-mono text-xs mb-3 opacity-50">0{i + 1}</div>
                  <div className="text-sm font-light text-white text-center">{dim}</div>
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
};

const CaseCenter = () => {
  const cases = [
    {
      title: "德国光储充一体化",
      desc: "欧洲标杆项目，实现园区能源自给自足",
      metric: "降低成本 20%+",
      icon: <Sun className="w-5 h-5" />,
      image: "https://picsum.photos/seed/solar/800/600"
    },
    {
      title: "零碳园区充电网",
      desc: "智能调度充电负荷，削峰填谷",
      metric: "提升收益 15%+",
      icon: <Battery className="w-5 h-5" />,
      image: "https://picsum.photos/seed/ev/800/600"
    },
    {
      title: "水蓄冷优化",
      desc: "AI 预测冷负荷，优化蓄冰策略",
      metric: "能耗降低 18%",
      icon: <Droplet className="w-5 h-5" />,
      image: "https://picsum.photos/seed/water/800/600"
    },
    {
      title: "分布式光伏监控",
      desc: "海量节点接入，毫秒级故障诊断",
      metric: "运维效率 ↑ 40%",
      icon: <Wind className="w-5 h-5" />,
      image: "https://picsum.photos/seed/wind/800/600"
    }
  ];

  return (
    <section id="案例中心" className="py-32 relative bg-[#050505]">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        <Reveal>
          <h2 className="text-3xl md:text-5xl font-thin text-white mb-16">标杆案例 <span className="text-white/20">/ Cases</span></h2>
        </Reveal>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {cases.map((item, i) => (
            <Reveal key={i} delay={i * 0.1}>
              <div className="group relative h-[400px] rounded-3xl overflow-hidden cursor-pointer">
                <img 
                  src={item.image} 
                  alt={item.title}
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0A] via-[#0A0A0A]/40 to-transparent opacity-80 group-hover:opacity-90 transition-opacity" />
                
                <div className="absolute inset-0 p-8 flex flex-col justify-end">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center text-white">
                      {item.icon}
                    </div>
                    <div className="px-3 py-1 rounded-full bg-[#0066FF]/20 border border-[#0066FF]/30 text-[#00E5FF] text-xs font-mono opacity-0 group-hover:opacity-100 transition-opacity translate-y-4 group-hover:translate-y-0 duration-300">
                      {item.metric}
                    </div>
                  </div>
                  <h3 className="text-2xl font-medium text-white mb-2">{item.title}</h3>
                  <p className="text-white/60 font-light text-sm">{item.desc}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
};

const AboutUs = () => {
  const geoUrl = "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json";
  
  const markers = [
    { name: "深圳 (HQ)", coordinates: [114.0579, 22.5431] },
    { name: "加州", coordinates: [-119.4179, 36.7783] },
    { name: "泰国", coordinates: [100.9925, 15.8700] },
    { name: "德国", coordinates: [10.4515, 51.1657] },
    { name: "越南", coordinates: [108.2772, 14.0583] },
    { name: "澳大利亚", coordinates: [133.7751, -25.2744] }
  ];

  return (
    <section id="关于我们" className="py-32 relative bg-[#0A0A0A] overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 md:px-12 relative z-10">
        <Reveal>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-16 items-center mb-24">
            <div>
              <h2 className="text-3xl md:text-5xl font-thin text-white mb-6">数据驱动的<br/><span className="text-[#00E5FF]">全球化布局</span></h2>
              <p className="text-white/50 font-light leading-relaxed mb-8">
                2017年成立于加州，2025年设立深圳总部。作为北美领先的能源交易与虚拟电厂平台，我们致力于将全球视野与本地化服务结合，推动零碳新质生产力发展。
              </p>
              
              <div className="grid grid-cols-2 gap-8">
                <div>
                  <div className="text-4xl font-light text-white mb-2 flex items-baseline gap-1">
                    <AnimatedCounter value={1} />
                    <span className="text-xl text-[#0066FF]">GW+</span>
                  </div>
                  <div className="text-xs text-white/40 font-mono uppercase tracking-wider">累计运营资产</div>
                </div>
                <div>
                  <div className="text-4xl font-light text-white mb-2 flex items-baseline gap-1">
                    <AnimatedCounter value={5} />
                    <span className="text-xl text-[#0066FF]">亿度+</span>
                  </div>
                  <div className="text-xs text-white/40 font-mono uppercase tracking-wider">累计节电</div>
                </div>
                <div>
                  <div className="text-4xl font-light text-white mb-2 flex items-baseline gap-1">
                    <AnimatedCounter value={30} />
                    <span className="text-xl text-[#0066FF]">万吨+</span>
                  </div>
                  <div className="text-xs text-white/40 font-mono uppercase tracking-wider">减碳量</div>
                </div>
              </div>
            </div>
            
            <div className="relative h-[400px] w-full bg-white/[0.02] rounded-3xl border border-white/5 p-4">
              <ComposableMap projection="geoMercator" projectionConfig={{ scale: 100 }} className="w-full h-full opacity-60">
                <Geographies geography={geoUrl}>
                  {({ geographies }) =>
                    geographies.map((geo) => (
                      <Geography
                        key={geo.rsmKey}
                        geography={geo}
                        fill="#1A1A1A"
                        stroke="#333333"
                        strokeWidth={0.5}
                        style={{
                          default: { outline: "none" },
                          hover: { fill: "#222", outline: "none" },
                          pressed: { outline: "none" },
                        }}
                      />
                    ))
                  }
                </Geographies>
                {markers.map(({ name, coordinates }) => (
                  <Marker key={name} coordinates={coordinates as [number, number]}>
                    <motion.circle 
                      r={4} 
                      fill="#00E5FF" 
                      animate={{ scale: [1, 1.5, 1], opacity: [1, 0.5, 1] }}
                      transition={{ duration: 2, repeat: Infinity }}
                    />
                    <circle r={2} fill="#FFF" />
                    <text
                      textAnchor="middle"
                      y={-10}
                      style={{ fontFamily: "system-ui", fill: "#FFF", fontSize: "8px", fontWeight: 300 }}
                    >
                      {name}
                    </text>
                  </Marker>
                ))}
              </ComposableMap>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
};

const AIInteractionHub = () => {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<{role: 'user'|'ai', text: string}[]>([
    { role: 'ai', text: '您好，我是 Gemini 能源诊断助手。您可以输入“电费过高”或“碳关税咨询”来体验我的诊断能力。' }
  ]);
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const handleSend = (text: string = input) => {
    if (!text.trim()) return;
    
    setMessages(prev => [...prev, { role: 'user', text }]);
    setInput("");
    setIsTyping(true);

    // Simulate AI response
    setTimeout(() => {
      let response = "我正在分析您的能源数据...";
      if (text.includes("电费过高")) {
        response = "诊断结果：您的企业在峰值时段用电占比较高。建议部署 Aethra·驭能™ 系统，通过 AI 削峰填谷和智能水蓄冷优化，预计可降低容量电费与尖峰电费 15%-20%。";
      } else if (text.includes("碳关税") || text.includes("CBAM")) {
        response = "诊断结果：针对欧盟 CBAM 机制，建议部署 Aethra·绿擎™。我们将为您提供全生命周期 LCA 建模，实时生成符合国际标准的碳足迹追踪报告，确保供应链绿色合规。";
      }
      
      setMessages(prev => [...prev, { role: 'ai', text: response }]);
      setIsTyping(false);
    }, 1500);
  };

  return (
    <section className="py-24 relative bg-[#0A0A0A]">
      <div className="max-w-4xl mx-auto px-6">
        <Reveal>
          <div className="rounded-3xl border border-white/10 bg-white/[0.02] overflow-hidden backdrop-blur-xl">
            <div className="p-6 border-b border-white/10 flex items-center gap-4 bg-white/[0.01]">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#0066FF] to-[#00E5FF] flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="text-white font-medium">Gemini 能源诊断</h3>
                <p className="text-white/40 text-xs font-light">AI 实时驱动的零碳顾问</p>
              </div>
            </div>
            
            <div className="h-[400px] overflow-y-auto p-6 flex flex-col gap-6">
              {messages.map((msg, i) => (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  key={i} 
                  className={cn(
                    "max-w-[80%] rounded-2xl p-4 font-light text-sm leading-relaxed",
                    msg.role === 'user' 
                      ? "bg-white/10 text-white self-end rounded-tr-sm" 
                      : "bg-[#0066FF]/10 text-white/90 border border-[#0066FF]/20 self-start rounded-tl-sm"
                  )}
                >
                  {msg.text}
                </motion.div>
              ))}
              {isTyping && (
                <div className="bg-[#0066FF]/10 border border-[#0066FF]/20 self-start rounded-2xl rounded-tl-sm p-4 flex gap-1">
                  <motion.div animate={{ y: [0, -5, 0] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0 }} className="w-1.5 h-1.5 bg-[#00E5FF] rounded-full" />
                  <motion.div animate={{ y: [0, -5, 0] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0.2 }} className="w-1.5 h-1.5 bg-[#00E5FF] rounded-full" />
                  <motion.div animate={{ y: [0, -5, 0] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0.4 }} className="w-1.5 h-1.5 bg-[#00E5FF] rounded-full" />
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            <div className="p-4 border-t border-white/10 bg-white/[0.01]">
              <div className="flex gap-2 mb-4">
                <button onClick={() => handleSend("电费过高")} className="text-xs px-3 py-1.5 rounded-full border border-white/10 text-white/60 hover:text-white hover:bg-white/5 transition-colors">
                  电费过高
                </button>
                <button onClick={() => handleSend("碳关税咨询")} className="text-xs px-3 py-1.5 rounded-full border border-white/10 text-white/60 hover:text-white hover:bg-white/5 transition-colors">
                  碳关税咨询
                </button>
              </div>
              <div className="relative">
                <input 
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                  placeholder="输入您的能源痛点..."
                  className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-4 pr-12 text-sm text-white focus:outline-none focus:border-[#0066FF]/50 transition-colors font-light"
                />
                <button 
                  onClick={() => handleSend()}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-white/40 hover:text-[#00E5FF] transition-colors"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
};

const Footer = () => {
  return (
    <footer className="bg-[#050505] pt-20 pb-10 border-t border-white/5">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center gap-2 mb-6">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#0066FF] to-[#00E5FF] flex items-center justify-center text-white font-bold text-xs">
                AE
              </div>
              <span className="text-white font-light tracking-widest text-sm">AethraVolt</span>
            </div>
            <p className="text-white/40 font-light text-sm max-w-sm mb-8">
              AI+能源驱动的“零碳新质生产力”运营商。以数据为关键要素，重构区域能源体系。
            </p>
          </div>
          
          <div>
            <h4 className="text-white font-medium mb-6 text-sm">联系我们</h4>
            <ul className="space-y-4 text-sm font-light text-white/50">
              <li>全球总部：深圳南山区清华信息港科研楼</li>
              <li>邮箱：info@aethravolt.com</li>
            </ul>
          </div>
          
          <div>
            <h4 className="text-white font-medium mb-6 text-sm">快速链接</h4>
            <ul className="space-y-4 text-sm font-light text-white/50">
              <li><a href="#首页" className="hover:text-white transition-colors">首页</a></li>
              <li><a href="#产品中心" className="hover:text-white transition-colors">产品中心</a></li>
              <li><a href="#案例中心" className="hover:text-white transition-colors">案例中心</a></li>
              <li><a href="#关于我们" className="hover:text-white transition-colors">关于我们</a></li>
            </ul>
          </div>
        </div>
        
        <div className="pt-8 border-t border-white/10 flex flex-col md:flex-row items-center justify-between gap-4 text-xs font-light text-white/30">
          <p>© 2026 AethraVolt 合擎源动. All rights reserved.</p>
          <div className="flex gap-6">
            <a href="#" className="hover:text-white transition-colors">隐私政策</a>
            <a href="#" className="hover:text-white transition-colors">服务条款</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

const ProgressBar = () => {
  const { scrollYProgress } = useScroll();
  const opacity = useTransform(scrollYProgress, [0, 1], [0.1, 1]);

  return (
    <motion.div
      className="fixed top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-[#0066FF] to-[#00E5FF] origin-left z-[60]"
      style={{ scaleX: scrollYProgress, opacity }}
    />
  );
};

export default function App() {
  return (
    <div className="bg-[#0A0A0A] min-h-screen text-white selection:bg-[#0066FF]/30 selection:text-white font-sans">
      <ProgressBar />
      <Navbar />
      <Hero />
      <ProductCenter />
      <CaseCenter />
      <AboutUs />
      <AIInteractionHub />
      <Footer />
    </div>
  );
}
