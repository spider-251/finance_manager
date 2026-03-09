import { useState, useEffect, useRef } from "react";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid } from "recharts";

const COLORS = ["#f59e0b", "#10b981", "#3b82f6", "#ef4444", "#8b5cf6", "#ec4899", "#06b6d4", "#84cc16"];

const CATEGORIES = ["Food", "Transport", "Shopping", "Entertainment", "Health", "Utilities", "Rent", "Other"];

const defaultExpenses = [
  { id: 1, desc: "Groceries", amount: 2400, category: "Food", date: "2026-03-01" },
  { id: 2, desc: "Metro pass", amount: 500, category: "Transport", date: "2026-03-02" },
  { id: 3, desc: "Netflix", amount: 649, category: "Entertainment", date: "2026-03-03" },
  { id: 4, desc: "Electricity bill", amount: 1200, category: "Utilities", date: "2026-03-04" },
  { id: 5, desc: "Swiggy order", amount: 780, category: "Food", date: "2026-03-05" },
  { id: 6, desc: "Gym", amount: 1500, category: "Health", date: "2026-03-06" },
];

export default function ExpenseManager() {
  const [expenses, setExpenses] = useState(defaultExpenses);
  const [form, setForm] = useState({ desc: "", amount: "", category: "Food", date: new Date().toISOString().split("T")[0] });
  const [tab, setTab] = useState("dashboard");
  const [aiMessages, setAiMessages] = useState([]);
  const [userInput, setUserInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [income, setIncome] = useState(50000);
  const [editIncome, setEditIncome] = useState(false);
  const chatEndRef = useRef(null);
  const nextId = useRef(7);

  useEffect(() => {
    if (chatEndRef.current) chatEndRef.current.scrollIntoView({ behavior: "smooth" });
  }, [aiMessages]);

  const totalSpent = expenses.reduce((s, e) => s + e.amount, 0);
  const savings = income - totalSpent;
  const savingsRate = ((savings / income) * 100).toFixed(1);

  const categoryData = CATEGORIES.map(cat => ({
    name: cat,
    value: expenses.filter(e => e.category === cat).reduce((s, e) => s + e.amount, 0)
  })).filter(d => d.value > 0);

  const addExpense = () => {
    if (!form.desc || !form.amount) return;
    setExpenses(prev => [...prev, { ...form, amount: parseFloat(form.amount), id: nextId.current++ }]);
    setForm({ desc: "", amount: "", category: "Food", date: new Date().toISOString().split("T")[0] });
  };

  const deleteExpense = (id) => setExpenses(prev => prev.filter(e => e.id !== id));

  const buildContext = () => {
    const catBreakdown = categoryData.map(c => `${c.name}: ₹${c.value}`).join(", ");
    return `User's financial data:
- Monthly Income: ₹${income}
- Total Spent: ₹${totalSpent}
- Savings: ₹${savings} (${savingsRate}%)
- Spending breakdown: ${catBreakdown}
- Recent expenses: ${expenses.slice(-5).map(e => `${e.desc} ₹${e.amount} (${e.category})`).join(", ")}`;
  };

  const askAI = async (question) => {
    if (!question.trim()) return;
    const userMsg = { role: "user", content: question };
    setAiMessages(prev => [...prev, userMsg]);
    setUserInput("");
    setLoading(true);
    try {
      const context = buildContext();
      const history = [...aiMessages, userMsg].map(m => ({ role: m.role, content: m.content }));
      const systemPrompt = `You are a smart, friendly personal finance AI advisor. ${context}

Your job: Give sharp, actionable, personalized savings advice. Be concise but impactful. Use ₹ for currency. 
- Give specific numbers and percentages
- Suggest practical short-term savings plans (weekly/monthly)
- Identify wasteful spending patterns
- Recommend investment options suitable for India (SIP, FD, RD, PPF, ELSS)
- Keep responses under 200 words unless asked for detail
- Use bullet points for clarity`;

      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          system: systemPrompt,
          messages: history
        })
      });
      const data = await response.json();
      const reply = data.content?.map(b => b.text || "").join("") || "Sorry, couldn't get a response.";
      setAiMessages(prev => [...prev, { role: "assistant", content: reply }]);
    } catch (err) {
      setAiMessages(prev => [...prev, { role: "assistant", content: "Error connecting to AI. Please try again." }]);
    }
    setLoading(false);
  };

  const quickPrompts = [
    "Where am I overspending?",
    "Give me a 30-day savings plan",
    "Best short-term investment for my savings",
    "How to cut food expenses by 30%?"
  ];

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(135deg, #0a0a0f 0%, #0d1117 50%, #0a0f0a 100%)",
      fontFamily: "'Georgia', 'Times New Roman', serif",
      color: "#e8e0d4",
      padding: "0"
    }}>
      {/* Ambient background */}
      <div style={{
        position: "fixed", inset: 0, pointerEvents: "none", zIndex: 0,
        background: "radial-gradient(ellipse 80% 40% at 20% 20%, rgba(245,158,11,0.04) 0%, transparent 60%), radial-gradient(ellipse 60% 40% at 80% 80%, rgba(16,185,129,0.04) 0%, transparent 60%)"
      }} />

      <div style={{ position: "relative", zIndex: 1, maxWidth: 1100, margin: "0 auto", padding: "24px 16px" }}>
        
        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <div style={{ fontSize: 11, letterSpacing: 6, color: "#f59e0b", textTransform: "uppercase", marginBottom: 8, opacity: 0.8 }}>
            ◆ Smart Finance ◆
          </div>
          <h1 style={{ fontSize: 36, fontWeight: "normal", margin: 0, letterSpacing: -1, color: "#f5f0e8" }}>
            Expense Intelligence
          </h1>
          <p style={{ color: "#6b7280", fontSize: 13, marginTop: 6, letterSpacing: 1 }}>
            AI-Powered Personal Finance Manager
          </p>
        </div>

        {/* Income Bar */}
        <div style={{
          background: "rgba(245,158,11,0.06)", border: "1px solid rgba(245,158,11,0.2)",
          borderRadius: 12, padding: "14px 20px", marginBottom: 24,
          display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap"
        }}>
          <span style={{ color: "#9ca3af", fontSize: 13, letterSpacing: 1 }}>MONTHLY INCOME</span>
          {editIncome ? (
            <div style={{ display: "flex", gap: 8 }}>
              <input type="number" value={income} onChange={e => setIncome(+e.target.value)}
                style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(245,158,11,0.4)", borderRadius: 6, padding: "4px 10px", color: "#f5f0e8", width: 120, fontSize: 16 }} />
              <button onClick={() => setEditIncome(false)} style={{ background: "#f59e0b", border: "none", borderRadius: 6, padding: "4px 12px", cursor: "pointer", color: "#0a0a0f", fontWeight: "bold" }}>✓</button>
            </div>
          ) : (
            <span onClick={() => setEditIncome(true)} style={{ fontSize: 22, color: "#f59e0b", cursor: "pointer", fontWeight: "bold" }}>
              ₹{income.toLocaleString()} <span style={{ fontSize: 12, color: "#6b7280" }}>✏️</span>
            </span>
          )}
          <div style={{ marginLeft: "auto", display: "flex", gap: 24, flexWrap: "wrap" }}>
            <div style={{ textAlign: "right" }}>
              <div style={{ fontSize: 11, color: "#6b7280", letterSpacing: 1 }}>SPENT</div>
              <div style={{ fontSize: 18, color: "#ef4444" }}>₹{totalSpent.toLocaleString()}</div>
            </div>
            <div style={{ textAlign: "right" }}>
              <div style={{ fontSize: 11, color: "#6b7280", letterSpacing: 1 }}>SAVED</div>
              <div style={{ fontSize: 18, color: savings >= 0 ? "#10b981" : "#ef4444" }}>₹{savings.toLocaleString()}</div>
            </div>
            <div style={{ textAlign: "right" }}>
              <div style={{ fontSize: 11, color: "#6b7280", letterSpacing: 1 }}>RATE</div>
              <div style={{ fontSize: 18, color: parseFloat(savingsRate) >= 20 ? "#10b981" : "#f59e0b" }}>{savingsRate}%</div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div style={{ display: "flex", gap: 4, marginBottom: 24, background: "rgba(255,255,255,0.03)", borderRadius: 10, padding: 4 }}>
          {[["dashboard", "📊 Dashboard"], ["expenses", "💸 Expenses"], ["ai", "🤖 AI Advisor"]].map(([key, label]) => (
            <button key={key} onClick={() => setTab(key)} style={{
              flex: 1, padding: "10px 16px", borderRadius: 8, border: "none", cursor: "pointer",
              background: tab === key ? "rgba(245,158,11,0.15)" : "transparent",
              color: tab === key ? "#f59e0b" : "#6b7280",
              fontFamily: "inherit", fontSize: 13, letterSpacing: 0.5,
              borderBottom: tab === key ? "2px solid #f59e0b" : "2px solid transparent",
              transition: "all 0.2s"
            }}>{label}</button>
          ))}
        </div>

        {/* DASHBOARD TAB */}
        {tab === "dashboard" && (
          <div>
            {/* Stats Grid */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 16, marginBottom: 24 }}>
              {[
                { label: "Total Expenses", value: `₹${totalSpent.toLocaleString()}`, color: "#ef4444", icon: "📉" },
                { label: "Savings", value: `₹${savings.toLocaleString()}`, color: savings >= 0 ? "#10b981" : "#ef4444", icon: "💰" },
                { label: "Savings Rate", value: `${savingsRate}%`, color: parseFloat(savingsRate) >= 20 ? "#10b981" : "#f59e0b", icon: "📈" },
                { label: "Transactions", value: expenses.length, color: "#3b82f6", icon: "🔢" },
              ].map(stat => (
                <div key={stat.label} style={{
                  background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)",
                  borderRadius: 12, padding: "20px", transition: "border-color 0.2s"
                }}>
                  <div style={{ fontSize: 24, marginBottom: 8 }}>{stat.icon}</div>
                  <div style={{ fontSize: 28, fontWeight: "bold", color: stat.color }}>{stat.value}</div>
                  <div style={{ fontSize: 12, color: "#6b7280", letterSpacing: 1, marginTop: 4 }}>{stat.label.toUpperCase()}</div>
                </div>
              ))}
            </div>

            {/* Charts */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 24 }}>
              <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 12, padding: 20 }}>
                <div style={{ fontSize: 12, color: "#6b7280", letterSpacing: 2, marginBottom: 16 }}>SPENDING BY CATEGORY</div>
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie data={categoryData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} dataKey="value" paddingAngle={3}>
                      {categoryData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                    </Pie>
                    <Tooltip formatter={v => `₹${v.toLocaleString()}`} contentStyle={{ background: "#1a1a2e", border: "1px solid #f59e0b", borderRadius: 8, color: "#e8e0d4" }} />
                  </PieChart>
                </ResponsiveContainer>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 8 }}>
                  {categoryData.map((c, i) => (
                    <div key={c.name} style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 11, color: "#9ca3af" }}>
                      <div style={{ width: 8, height: 8, borderRadius: "50%", background: COLORS[i % COLORS.length] }} />
                      {c.name}
                    </div>
                  ))}
                </div>
              </div>

              <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 12, padding: 20 }}>
                <div style={{ fontSize: 12, color: "#6b7280", letterSpacing: 2, marginBottom: 16 }}>CATEGORY BAR CHART</div>
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={categoryData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                    <XAxis dataKey="name" tick={{ fill: "#6b7280", fontSize: 10 }} />
                    <YAxis tick={{ fill: "#6b7280", fontSize: 10 }} />
                    <Tooltip formatter={v => `₹${v.toLocaleString()}`} contentStyle={{ background: "#1a1a2e", border: "1px solid #f59e0b", borderRadius: 8, color: "#e8e0d4" }} />
                    <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                      {categoryData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Savings Health */}
            <div style={{ background: "rgba(16,185,129,0.06)", border: "1px solid rgba(16,185,129,0.2)", borderRadius: 12, padding: 20 }}>
              <div style={{ fontSize: 12, color: "#10b981", letterSpacing: 2, marginBottom: 12 }}>💡 SAVINGS HEALTH CHECK</div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 12 }}>
                {[
                  { label: "50-30-20 Rule", ideal: income * 0.20, actual: savings, tip: "20% savings target" },
                  { label: "Emergency Fund", ideal: income * 3, actual: savings, tip: "3 months income buffer" },
                  { label: "Investable Surplus", ideal: income * 0.15, actual: savings * 0.75, tip: "15% for investments" },
                ].map(item => (
                  <div key={item.label} style={{ background: "rgba(255,255,255,0.03)", borderRadius: 8, padding: 12 }}>
                    <div style={{ fontSize: 12, color: "#e8e0d4", marginBottom: 4 }}>{item.label}</div>
                    <div style={{ fontSize: 11, color: "#6b7280", marginBottom: 8 }}>{item.tip}</div>
                    <div style={{ background: "rgba(255,255,255,0.08)", borderRadius: 4, height: 6, overflow: "hidden" }}>
                      <div style={{
                        height: "100%", borderRadius: 4,
                        width: `${Math.min(100, (item.actual / item.ideal) * 100)}%`,
                        background: item.actual >= item.ideal ? "#10b981" : "#f59e0b",
                        transition: "width 0.5s"
                      }} />
                    </div>
                    <div style={{ fontSize: 11, color: "#9ca3af", marginTop: 4 }}>
                      ₹{Math.round(item.actual).toLocaleString()} / ₹{Math.round(item.ideal).toLocaleString()}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* EXPENSES TAB */}
        {tab === "expenses" && (
          <div>
            {/* Add Expense Form */}
            <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 12, padding: 20, marginBottom: 20 }}>
              <div style={{ fontSize: 12, color: "#6b7280", letterSpacing: 2, marginBottom: 16 }}>ADD EXPENSE</div>
              <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr auto", gap: 12, alignItems: "end" }}>
                {[
                  { key: "desc", placeholder: "Description", type: "text" },
                  { key: "amount", placeholder: "Amount (₹)", type: "number" },
                  { key: "date", placeholder: "Date", type: "date" },
                ].map(f => (
                  <input key={f.key} type={f.type} placeholder={f.placeholder} value={form[f.key]}
                    onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))}
                    style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.12)", borderRadius: 8, padding: "10px 14px", color: "#e8e0d4", fontFamily: "inherit", fontSize: 14, outline: "none" }} />
                ))}
                <select value={form.category} onChange={e => setForm(p => ({ ...p, category: e.target.value }))}
                  style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.12)", borderRadius: 8, padding: "10px 14px", color: "#e8e0d4", fontFamily: "inherit", fontSize: 14, outline: "none" }}>
                  {CATEGORIES.map(c => <option key={c} value={c} style={{ background: "#1a1a2e" }}>{c}</option>)}
                </select>
                <button onClick={addExpense} style={{
                  background: "linear-gradient(135deg, #f59e0b, #d97706)", border: "none", borderRadius: 8,
                  padding: "10px 20px", color: "#0a0a0f", fontWeight: "bold", cursor: "pointer", fontSize: 14, letterSpacing: 0.5
                }}>+ Add</button>
              </div>
            </div>

            {/* Expense List */}
            <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 12, overflow: "hidden" }}>
              <div style={{ padding: "16px 20px", borderBottom: "1px solid rgba(255,255,255,0.08)", display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr auto", gap: 12 }}>
                {["Description", "Category", "Date", "Amount", ""].map(h => (
                  <div key={h} style={{ fontSize: 11, color: "#6b7280", letterSpacing: 2 }}>{h.toUpperCase()}</div>
                ))}
              </div>
              {expenses.length === 0 && <div style={{ padding: 40, textAlign: "center", color: "#6b7280" }}>No expenses yet. Add your first one!</div>}
              {[...expenses].reverse().map(e => (
                <div key={e.id} style={{
                  padding: "14px 20px", borderBottom: "1px solid rgba(255,255,255,0.05)",
                  display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr auto", gap: 12, alignItems: "center",
                  transition: "background 0.15s"
                }}
                  onMouseEnter={ev => ev.currentTarget.style.background = "rgba(255,255,255,0.03)"}
                  onMouseLeave={ev => ev.currentTarget.style.background = "transparent"}
                >
                  <div style={{ color: "#e8e0d4", fontSize: 14 }}>{e.desc}</div>
                  <div>
                    <span style={{
                      fontSize: 11, padding: "3px 8px", borderRadius: 20,
                      background: `${COLORS[CATEGORIES.indexOf(e.category) % COLORS.length]}22`,
                      color: COLORS[CATEGORIES.indexOf(e.category) % COLORS.length],
                      border: `1px solid ${COLORS[CATEGORIES.indexOf(e.category) % COLORS.length]}44`
                    }}>{e.category}</span>
                  </div>
                  <div style={{ color: "#6b7280", fontSize: 13 }}>{e.date}</div>
                  <div style={{ color: "#ef4444", fontWeight: "bold" }}>₹{e.amount.toLocaleString()}</div>
                  <button onClick={() => deleteExpense(e.id)} style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.2)", borderRadius: 6, padding: "4px 10px", color: "#ef4444", cursor: "pointer", fontSize: 12 }}>✕</button>
                </div>
              ))}
              <div style={{ padding: "14px 20px", background: "rgba(245,158,11,0.05)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ color: "#9ca3af", fontSize: 13, letterSpacing: 1 }}>TOTAL</span>
                <span style={{ color: "#f59e0b", fontWeight: "bold", fontSize: 18 }}>₹{totalSpent.toLocaleString()}</span>
              </div>
            </div>
          </div>
        )}

        {/* AI ADVISOR TAB */}
        {tab === "ai" && (
          <div>
            <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 12, padding: 20, marginBottom: 16 }}>
              <div style={{ fontSize: 12, color: "#6b7280", letterSpacing: 2, marginBottom: 4 }}>🤖 AI FINANCIAL ADVISOR</div>
              <p style={{ color: "#9ca3af", fontSize: 13, margin: 0 }}>Ask anything about your spending, savings, or investment plans. AI has access to your real expense data.</p>
            </div>

            {/* Quick Prompts */}
            {aiMessages.length === 0 && (
              <div style={{ marginBottom: 16 }}>
                <div style={{ fontSize: 11, color: "#6b7280", letterSpacing: 2, marginBottom: 12 }}>QUICK QUESTIONS</div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 8 }}>
                  {quickPrompts.map(p => (
                    <button key={p} onClick={() => askAI(p)} style={{
                      background: "rgba(245,158,11,0.06)", border: "1px solid rgba(245,158,11,0.2)",
                      borderRadius: 8, padding: "12px 16px", color: "#f5f0e8", cursor: "pointer",
                      fontFamily: "inherit", fontSize: 13, textAlign: "left", transition: "all 0.2s"
                    }}
                      onMouseEnter={e => e.currentTarget.style.background = "rgba(245,158,11,0.12)"}
                      onMouseLeave={e => e.currentTarget.style.background = "rgba(245,158,11,0.06)"}
                    >💡 {p}</button>
                  ))}
                </div>
              </div>
            )}

            {/* Chat Window */}
            <div style={{
              background: "rgba(0,0,0,0.3)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 12,
              minHeight: 350, maxHeight: 450, overflowY: "auto", padding: 20, marginBottom: 16, display: "flex", flexDirection: "column", gap: 16
            }}>
              {aiMessages.length === 0 && (
                <div style={{ textAlign: "center", color: "#4b5563", padding: "60px 20px" }}>
                  <div style={{ fontSize: 40, marginBottom: 12 }}>🤖</div>
                  <div>Ask me anything about your finances...</div>
                </div>
              )}
              {aiMessages.map((msg, i) => (
                <div key={i} style={{ display: "flex", justifyContent: msg.role === "user" ? "flex-end" : "flex-start" }}>
                  <div style={{
                    maxWidth: "80%", padding: "12px 16px", borderRadius: msg.role === "user" ? "12px 12px 4px 12px" : "12px 12px 12px 4px",
                    background: msg.role === "user" ? "rgba(245,158,11,0.15)" : "rgba(16,185,129,0.08)",
                    border: msg.role === "user" ? "1px solid rgba(245,158,11,0.3)" : "1px solid rgba(16,185,129,0.2)",
                    color: "#e8e0d4", fontSize: 14, lineHeight: 1.6, whiteSpace: "pre-wrap"
                  }}>{msg.content}</div>
                </div>
              ))}
              {loading && (
                <div style={{ display: "flex", justifyContent: "flex-start" }}>
                  <div style={{ padding: "12px 20px", background: "rgba(16,185,129,0.08)", border: "1px solid rgba(16,185,129,0.2)", borderRadius: "12px 12px 12px 4px", color: "#10b981", fontSize: 14 }}>
                    Analyzing your data<span style={{ animation: "pulse 1s infinite" }}>...</span>
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            {/* Input */}
            <div style={{ display: "flex", gap: 12 }}>
              <input
                value={userInput} onChange={e => setUserInput(e.target.value)}
                onKeyDown={e => e.key === "Enter" && !e.shiftKey && askAI(userInput)}
                placeholder="Ask about your spending, savings plans, investments..."
                style={{
                  flex: 1, background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.15)",
                  borderRadius: 10, padding: "14px 18px", color: "#e8e0d4", fontFamily: "inherit", fontSize: 14, outline: "none"
                }} />
              <button onClick={() => askAI(userInput)} disabled={loading || !userInput.trim()} style={{
                background: loading ? "rgba(245,158,11,0.3)" : "linear-gradient(135deg, #f59e0b, #d97706)",
                border: "none", borderRadius: 10, padding: "14px 24px", color: "#0a0a0f",
                fontWeight: "bold", cursor: loading ? "not-allowed" : "pointer", fontSize: 14, letterSpacing: 0.5
              }}>
                {loading ? "..." : "Ask →"}
              </button>
            </div>
            {aiMessages.length > 0 && (
              <div style={{ marginTop: 12, display: "flex", flexWrap: "wrap", gap: 8 }}>
                {quickPrompts.map(p => (
                  <button key={p} onClick={() => askAI(p)} style={{
                    background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.1)",
                    borderRadius: 20, padding: "6px 14px", color: "#9ca3af", cursor: "pointer", fontFamily: "inherit", fontSize: 12
                  }}>{p}</button>
                ))}
              </div>
            )}
          </div>
        )}

        <div style={{ textAlign: "center", marginTop: 32, fontSize: 11, color: "#374151", letterSpacing: 2 }}>
          ◆ EXPENSE INTELLIGENCE · AI-POWERED · {new Date().getFullYear()} ◆
        </div>
      </div>
    </div>
  );
}
