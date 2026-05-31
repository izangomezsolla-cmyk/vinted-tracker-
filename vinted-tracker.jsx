import { useState, useEffect, useMemo } from "react";

const CATEGORIES = ["Perfume", "Camiseta"];

function getFromStorage(key, fallback) {
  try {
    const val = localStorage.getItem(key);
    return val ? JSON.parse(val) : fallback;
  } catch { return fallback; }
}

export default function App() {
  const [tab, setTab] = useState("dashboard");
  const [transacciones, setTransacciones] = useState(() => getFromStorage("trans", []));
  const [stock, setStock] = useState(() => getFromStorage("stock", []));
  const [form, setForm] = useState({ tipo: "compra", categoria: "Perfume", nombre: "", precio: "", cantidad: 1, fecha: new Date().toISOString().slice(0,10), notas: "" });
  const [toast, setToast] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  useEffect(() => { localStorage.setItem("trans", JSON.stringify(transacciones)); }, [transacciones]);
  useEffect(() => { localStorage.setItem("stock", JSON.stringify(stock)); }, [stock]);

  const showToast = (msg, type = "ok") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 2800);
  };

  const stats = useMemo(() => {
    const ventas = transacciones.filter(t => t.tipo === "venta");
    const compras = transacciones.filter(t => t.tipo === "compra");
    const totalVentas = ventas.reduce((a, t) => a + t.precio * t.cantidad, 0);
    const totalCompras = compras.reduce((a, t) => a + t.precio * t.cantidad, 0);
    const beneficio = totalVentas - totalCompras;
    const unidadesVendidas = ventas.reduce((a, t) => a + t.cantidad, 0);
    const unidadesCompradas = compras.reduce((a, t) => a + t.cantidad, 0);
    return { totalVentas, totalCompras, beneficio, unidadesVendidas, unidadesCompradas };
  }, [transacciones]);

  const stockTotal = stock.reduce((a, s) => a + s.cantidad, 0);

  const handleRegistrar = () => {
    if (!form.nombre || !form.precio || form.cantidad < 1) {
      showToast("Rellena todos los campos obligatorios", "error"); return;
    }
    const nuevaTrans = { ...form, id: Date.now(), precio: parseFloat(form.precio), cantidad: parseInt(form.cantidad) };
    setTransacciones(prev => [nuevaTrans, ...prev]);

    if (form.tipo === "compra") {
      setStock(prev => {
        const idx = prev.findIndex(s => s.nombre.toLowerCase() === form.nombre.toLowerCase() && s.categoria === form.categoria);
        if (idx >= 0) {
          const copia = [...prev];
          copia[idx] = { ...copia[idx], cantidad: copia[idx].cantidad + parseInt(form.cantidad) };
          return copia;
        }
        return [...prev, { id: Date.now() + 1, categoria: form.categoria, nombre: form.nombre, cantidad: parseInt(form.cantidad), precioCoste: parseFloat(form.precio) }];
      });
    } else {
      setStock(prev => {
        const idx = prev.findIndex(s => s.nombre.toLowerCase() === form.nombre.toLowerCase() && s.categoria === form.categoria);
        if (idx >= 0) {
          const copia = [...prev];
          const nueva = copia[idx].cantidad - parseInt(form.cantidad);
          if (nueva <= 0) copia.splice(idx, 1);
          else copia[idx] = { ...copia[idx], cantidad: nueva };
          return copia;
        }
        return prev;
      });
    }
    setForm(f => ({ ...f, nombre: "", precio: "", cantidad: 1, notas: "" }));
    showToast(form.tipo === "compra" ? "Compra registrada ✓" : "Venta registrada ✓");
  };

  const eliminarTrans = (id) => {
    setTransacciones(prev => prev.filter(t => t.id !== id));
    setDeleteConfirm(null);
    showToast("Registro eliminado", "error");
  };

  const tabs = [
    { id: "dashboard", label: "Inicio", icon: "⌂" },
    { id: "registrar", label: "Añadir", icon: "＋" },
    { id: "historial", label: "Historial", icon: "◎" },
    { id: "stock", label: "Stock", icon: "▦" },
  ];

  return (
    <div style={{ minHeight: "100vh", background: "#faf8f5", color: "#1a1a1a", fontFamily: "'Cormorant Garamond', Georgia, serif", display: "flex", flexDirection: "column" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;1,300;1,400&family=Outfit:wght@300;400;500;600&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: #faf8f5; }
        ::-webkit-scrollbar { width: 3px; }
        ::-webkit-scrollbar-track { background: #faf8f5; }
        ::-webkit-scrollbar-thumb { background: #d4c5b8; border-radius: 2px; }
        input, select, textarea {
          background: #fff !important;
          color: #1a1a1a !important;
          border: 1.5px solid #e8e0d8 !important;
          border-radius: 10px !important;
          padding: 11px 14px !important;
          font-family: 'Outfit', sans-serif !important;
          font-size: 14px !important;
          font-weight: 400 !important;
          width: 100% !important;
          outline: none !important;
          transition: border-color 0.2s, box-shadow 0.2s;
        }
        input:focus, select:focus, textarea:focus {
          border-color: #e8725a !important;
          box-shadow: 0 0 0 3px rgba(232,114,90,0.1) !important;
        }
        select option { background: #fff; color: #1a1a1a; }
        .btn {
          border: none; border-radius: 10px; padding: 11px 20px;
          font-family: 'Outfit', sans-serif; font-size: 13px; font-weight: 500;
          cursor: pointer; transition: all 0.2s; letter-spacing: 0.02em;
        }
        .btn-primary { background: #1a1a1a; color: #faf8f5; }
        .btn-primary:hover { background: #2e2e2e; transform: translateY(-1px); box-shadow: 0 6px 20px rgba(0,0,0,0.15); }
        .btn-coral { background: #e8725a; color: #fff; }
        .btn-coral:hover { background: #d4614a; transform: translateY(-1px); box-shadow: 0 6px 20px rgba(232,114,90,0.3); }
        .btn-outline { background: transparent; color: #1a1a1a; border: 1.5px solid #e8e0d8 !important; }
        .btn-outline:hover { border-color: #1a1a1a !important; }
        .btn-ghost { background: transparent; color: #c0a898; border: 1.5px solid #eee8e2 !important; }
        .btn-ghost:hover { background: #fdf5f3; color: #e8725a; border-color: #e8725a !important; }
        .card {
          background: #fff;
          border: 1.5px solid #f0e8e0;
          border-radius: 16px;
          padding: 20px;
          box-shadow: 0 2px 12px rgba(0,0,0,0.04);
        }
        .card-hover:hover { box-shadow: 0 6px 24px rgba(0,0,0,0.08); transform: translateY(-1px); transition: all 0.2s; }
        .tag {
          display: inline-block; padding: 3px 10px; border-radius: 20px;
          font-family: 'Outfit', sans-serif; font-size: 11px; font-weight: 500; letter-spacing: 0.05em;
        }
        .tag-compra { background: #edf7f0; color: #2e7d52; }
        .tag-venta { background: #fdf0ed; color: #c0523a; }
        .tag-perfume { background: #f3eef8; color: #7c4daa; }
        .tag-camiseta { background: #edf3fc; color: #2a65c0; }
        .stat-card {
          background: #fff; border: 1.5px solid #f0e8e0; border-radius: 16px;
          padding: 22px 18px; position: relative; overflow: hidden;
          box-shadow: 0 2px 12px rgba(0,0,0,0.04);
          transition: all 0.2s;
        }
        .stat-card:hover { box-shadow: 0 8px 28px rgba(0,0,0,0.09); transform: translateY(-2px); }
        .stat-card .accent-bar { position: absolute; bottom: 0; left: 0; right: 0; height: 3px; background: var(--accent); border-radius: 0 0 14px 14px; }
        .grid2 { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
        @media (max-width: 560px) { .grid2 { grid-template-columns: 1fr; } }
        .section-label {
          font-family: 'Outfit', sans-serif; font-size: 10px; font-weight: 600;
          letter-spacing: 0.18em; text-transform: uppercase; color: #b8a898; margin-bottom: 14px;
        }
        .field-label {
          font-family: 'Outfit', sans-serif; font-size: 11px; font-weight: 500;
          letter-spacing: 0.1em; text-transform: uppercase; color: #a89888; margin-bottom: 6px;
        }
        .toast {
          position: fixed; bottom: 84px; left: 50%; transform: translateX(-50%);
          background: #1a1a1a; color: #faf8f5; border-radius: 12px;
          padding: 12px 22px; font-family: 'Outfit', sans-serif; font-size: 13px;
          z-index: 999; animation: slideUp 0.22s ease;
          box-shadow: 0 10px 30px rgba(0,0,0,0.25); white-space: nowrap;
        }
        .toast.error { background: #c0523a; }
        @keyframes slideUp { from { opacity:0; transform: translateX(-50%) translateY(12px); } to { opacity:1; transform: translateX(-50%) translateY(0); } }
        .nav-bar {
          position: fixed; bottom: 0; left: 0; right: 0;
          background: rgba(250,248,245,0.95); backdrop-filter: blur(12px);
          border-top: 1.5px solid #f0e8e0;
          display: flex; justify-content: space-around;
          padding: 10px 0 16px;
        }
        .nav-item {
          display: flex; flex-direction: column; align-items: center; gap: 3px;
          cursor: pointer; padding: 6px 18px; border-radius: 12px; transition: all 0.15s;
          font-family: 'Outfit', sans-serif; font-size: 10px; font-weight: 500;
          letter-spacing: 0.06em; text-transform: uppercase; color: #c0a898;
        }
        .nav-item.active { background: #fdf0ed; color: #e8725a; }
        .nav-item:not(.active):hover { color: #888; background: #f5f0ea; }
        .nav-icon { font-size: 17px; line-height: 1; }
        .trans-row {
          display: flex; align-items: flex-start; gap: 12px; padding: 16px;
          background: #fff; border: 1.5px solid #f0e8e0; border-radius: 14px;
          transition: all 0.15s;
        }
        .trans-row:hover { box-shadow: 0 4px 16px rgba(0,0,0,0.06); border-color: #e8e0d8; }
        .divider { height: 1.5px; background: #f5f0ea; margin: 4px 0; }
        .pill-toggle {
          display: grid; grid-template-columns: 1fr 1fr; gap: 6px;
          background: #f5f0ea; border-radius: 12px; padding: 5px;
        }
        .pill-opt {
          padding: 10px; border-radius: 9px; text-align: center; cursor: pointer;
          font-family: 'Outfit', sans-serif; font-size: 13px; font-weight: 500;
          transition: all 0.15s; color: #a89888;
        }
        .pill-opt.active-compra { background: #fff; color: #2e7d52; box-shadow: 0 2px 8px rgba(0,0,0,0.08); }
        .pill-opt.active-venta { background: #fff; color: #e8725a; box-shadow: 0 2px 8px rgba(0,0,0,0.08); }
        .modal-overlay {
          position: fixed; inset: 0; background: rgba(26,26,26,0.5);
          backdrop-filter: blur(4px);
          display: flex; align-items: center; justify-content: center; z-index: 998; padding: 20px;
        }
        .modal { background: #fff; border-radius: 20px; padding: 28px; max-width: 320px; width: 100%; box-shadow: 0 24px 60px rgba(0,0,0,0.2); }
        .empty-state { text-align: center; padding: 50px 20px; color: #c8b8a8; }
        .empty-icon { font-size: 42px; margin-bottom: 14px; opacity: 0.5; }
        .filter-pill {
          flex: 1; padding: 8px; border-radius: 8px; text-align: center; cursor: pointer;
          font-family: 'Outfit', sans-serif; font-size: 11px; font-weight: 600;
          letter-spacing: 0.08em; text-transform: uppercase; transition: all 0.15s;
          border: 1.5px solid #eee8e2; background: #fff; color: #b8a898;
        }
        .filter-pill.active { background: #1a1a1a; color: #faf8f5; border-color: #1a1a1a; }
        .preview-box {
          background: linear-gradient(135deg, #fdf0ed 0%, #faf8f5 100%);
          border: 1.5px solid #f0d8d0; border-radius: 12px;
          padding: 16px 18px; display: flex; justify-content: space-between; align-items: center;
        }
      `}</style>

      {/* Header */}
      <div style={{ padding: "22px 22px 10px", display: "flex", alignItems: "flex-end", justifyContent: "space-between", borderBottom: "1.5px solid #f0e8e0", background: "#faf8f5" }}>
        <div>
          <div style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: 26, fontWeight: 600, letterSpacing: "-0.02em", lineHeight: 1 }}>
            Mi Tienda
          </div>
          <div style={{ fontFamily: "Outfit, sans-serif", fontSize: 11, color: "#b8a898", letterSpacing: "0.14em", textTransform: "uppercase", marginTop: 3 }}>
            Vinted · Perfumes & Camisetas
          </div>
        </div>
        <div style={{ width: 40, height: 40, borderRadius: "50%", background: "linear-gradient(135deg, #e8725a, #c04060)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>
          🛍
        </div>
      </div>

      {/* Main content */}
      <div style={{ flex: 1, overflowY: "auto", padding: "20px 18px 90px" }}>
        {tab === "dashboard" && <Dashboard stats={stats} stockTotal={stockTotal} transacciones={transacciones} stock={stock} />}
        {tab === "registrar" && <Registrar form={form} setForm={setForm} onRegistrar={handleRegistrar} />}
        {tab === "historial" && <Historial transacciones={transacciones} onDelete={(id) => setDeleteConfirm(id)} />}
        {tab === "stock" && <StockView stock={stock} setStock={setStock} />}
      </div>

      {/* Nav */}
      <div className="nav-bar">
        {tabs.map(t => (
          <div key={t.id} className={`nav-item ${tab === t.id ? "active" : ""}`} onClick={() => setTab(t.id)}>
            <span className="nav-icon">{t.icon}</span>
            <span>{t.label}</span>
          </div>
        ))}
      </div>

      {/* Toast */}
      {toast && <div className={`toast ${toast.type === "error" ? "error" : ""}`}>{toast.msg}</div>}

      {/* Delete modal */}
      {deleteConfirm && (
        <div className="modal-overlay" onClick={() => setDeleteConfirm(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 22, fontWeight: 600, marginBottom: 8 }}>¿Eliminar registro?</div>
            <div style={{ fontFamily: "Outfit, sans-serif", fontSize: 13, color: "#a89888", marginBottom: 24, lineHeight: 1.6 }}>El stock no se ajustará automáticamente al eliminar.</div>
            <div style={{ display: "flex", gap: 10 }}>
              <button className="btn btn-outline" style={{ flex: 1 }} onClick={() => setDeleteConfirm(null)}>Cancelar</button>
              <button className="btn btn-coral" style={{ flex: 1 }} onClick={() => eliminarTrans(deleteConfirm)}>Eliminar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const tabs = [
  { id: "dashboard", label: "Inicio", icon: "⌂" },
  { id: "registrar", label: "Añadir", icon: "＋" },
  { id: "historial", label: "Historial", icon: "◎" },
  { id: "stock", label: "Stock", icon: "▦" },
];

function Dashboard({ stats, stockTotal, transacciones, stock }) {
  const fmt = n => `${n < 0 ? "-" : ""}€${Math.abs(n).toFixed(2)}`;
  const ultimas = transacciones.slice(0, 5);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      {/* Big beneficio */}
      <div style={{
        background: stats.beneficio >= 0
          ? "linear-gradient(135deg, #edf7f0, #f5fbf7)"
          : "linear-gradient(135deg, #fdf0ed, #fdf8f7)",
        border: `1.5px solid ${stats.beneficio >= 0 ? "#c0e8cc" : "#f0d0c8"}`,
        borderRadius: 18, padding: "24px 22px",
      }}>
        <div style={{ fontFamily: "Outfit, sans-serif", fontSize: 11, fontWeight: 600, letterSpacing: "0.14em", textTransform: "uppercase", color: stats.beneficio >= 0 ? "#5aaa78" : "#c06050", marginBottom: 6 }}>
          Beneficio Neto
        </div>
        <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 48, fontWeight: 600, lineHeight: 1, color: stats.beneficio >= 0 ? "#1e6040" : "#a03828", letterSpacing: "-0.02em" }}>
          {fmt(stats.beneficio)}
        </div>
        <div style={{ fontFamily: "Outfit, sans-serif", fontSize: 12, color: "#a89888", marginTop: 8 }}>
          {stats.unidadesVendidas} uds vendidas · {stats.unidadesCompradas} uds compradas
        </div>
      </div>

      {/* Stats grid */}
      <div className="grid2">
        {[
          { label: "Total Ventas", value: fmt(stats.totalVentas), accent: "#e8725a", sub: `${stats.unidadesVendidas} unidades` },
          { label: "Total Compras", value: fmt(stats.totalCompras), accent: "#2a65c0", sub: `${stats.unidadesCompradas} unidades` },
          { label: "En Stock", value: stockTotal, accent: "#7c4daa", sub: `${stock.length} productos` },
          { label: "Transacciones", value: transacciones.length, accent: "#c08030", sub: "registros totales" },
        ].map((s, i) => (
          <div key={i} className="stat-card" style={{ "--accent": s.accent }}>
            <div className="accent-bar" />
            <div style={{ fontFamily: "Outfit, sans-serif", fontSize: 10, fontWeight: 600, letterSpacing: "0.12em", textTransform: "uppercase", color: "#b8a898", marginBottom: 8 }}>{s.label}</div>
            <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 30, fontWeight: 600, color: s.accent, lineHeight: 1 }}>{s.value}</div>
            <div style={{ fontFamily: "Outfit, sans-serif", fontSize: 11, color: "#c8b8a8", marginTop: 5 }}>{s.sub}</div>
          </div>
        ))}
      </div>

      {/* Últimas */}
      {ultimas.length > 0 && (
        <div>
          <div className="section-label">Últimas transacciones</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {ultimas.map(t => (
              <div key={t.id} className="trans-row">
                <div style={{ width: 36, height: 36, borderRadius: 10, background: t.tipo === "venta" ? "#fdf0ed" : "#edf7f0", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, flexShrink: 0 }}>
                  {t.categoria === "Perfume" ? "🌸" : "👕"}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontFamily: "Outfit, sans-serif", fontSize: 14, fontWeight: 500, color: "#1a1a1a" }}>{t.nombre}</div>
                  <div style={{ fontFamily: "Outfit, sans-serif", fontSize: 11, color: "#b8a898", marginTop: 2 }}>{t.fecha} · {t.cantidad} ud{t.cantidad > 1 ? "s" : ""}</div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 18, fontWeight: 600, color: t.tipo === "venta" ? "#e8725a" : "#2e7d52" }}>
                    {t.tipo === "venta" ? "+" : "-"}€{(t.precio * t.cantidad).toFixed(2)}
                  </div>
                  <span className={`tag tag-${t.tipo}`}>{t.tipo}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {transacciones.length === 0 && (
        <div className="empty-state">
          <div className="empty-icon">🛍</div>
          <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 22, fontWeight: 500, color: "#a89888" }}>Sin datos aún</div>
          <div style={{ fontFamily: "Outfit, sans-serif", fontSize: 13, marginTop: 6, color: "#c8b8a8" }}>Añade tu primera transacción</div>
        </div>
      )}
    </div>
  );
}

function Registrar({ form, setForm, onRegistrar }) {
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18, maxWidth: 500, margin: "0 auto" }}>
      <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 26, fontWeight: 500, color: "#1a1a1a", letterSpacing: "-0.01em" }}>
        Nueva transacción
      </div>

      {/* Tipo toggle */}
      <div className="pill-toggle">
        {["compra", "venta"].map(t => (
          <div key={t} className={`pill-opt ${form.tipo === t ? `active-${t}` : ""}`} onClick={() => set("tipo", t)}>
            {t === "compra" ? "↓ Compra" : "↑ Venta"}
          </div>
        ))}
      </div>

      <div className="card" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <div>
          <div className="field-label">Categoría</div>
          <select value={form.categoria} onChange={e => set("categoria", e.target.value)}>
            {CATEGORIES.map(c => <option key={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <div className="field-label">Nombre / Descripción *</div>
          <input placeholder="Ej: Versace Eros 100ml" value={form.nombre} onChange={e => set("nombre", e.target.value)} />
        </div>
        <div className="grid2">
          <div>
            <div className="field-label">Precio unitario (€) *</div>
            <input type="number" placeholder="0.00" value={form.precio} onChange={e => set("precio", e.target.value)} min="0" step="0.01" />
          </div>
          <div>
            <div className="field-label">Cantidad</div>
            <input type="number" value={form.cantidad} onChange={e => set("cantidad", e.target.value)} min="1" />
          </div>
        </div>
        <div>
          <div className="field-label">Fecha</div>
          <input type="date" value={form.fecha} onChange={e => set("fecha", e.target.value)} />
        </div>
        <div>
          <div className="field-label">Notas</div>
          <textarea placeholder="Opcional..." value={form.notas} onChange={e => set("notas", e.target.value)} rows={2} style={{ resize: "vertical" }} />
        </div>
      </div>

      {form.nombre && form.precio && (
        <div className="preview-box">
          <div>
            <div style={{ fontFamily: "Outfit, sans-serif", fontSize: 11, color: "#b8a898", letterSpacing: "0.08em", textTransform: "uppercase" }}>Total operación</div>
            <div style={{ fontFamily: "Outfit, sans-serif", fontSize: 12, color: "#c0a898", marginTop: 2 }}>{form.cantidad} × €{parseFloat(form.precio || 0).toFixed(2)}</div>
          </div>
          <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 32, fontWeight: 600, color: form.tipo === "venta" ? "#e8725a" : "#2e7d52" }}>
            €{(parseFloat(form.precio || 0) * parseInt(form.cantidad || 1)).toFixed(2)}
          </div>
        </div>
      )}

      <button className="btn btn-primary" style={{ width: "100%", padding: "15px", fontFamily: "'Cormorant Garamond', serif", fontSize: 17, fontWeight: 600, letterSpacing: "0.04em" }} onClick={onRegistrar}>
        Registrar {form.tipo}
      </button>
    </div>
  );
}

function Historial({ transacciones, onDelete }) {
  const [filtro, setFiltro] = useState("todo");
  const [busqueda, setBusqueda] = useState("");

  const filtradas = transacciones.filter(t => {
    if (filtro === "compra" && t.tipo !== "compra") return false;
    if (filtro === "venta" && t.tipo !== "venta") return false;
    if (busqueda && !t.nombre.toLowerCase().includes(busqueda.toLowerCase())) return false;
    return true;
  });

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 26, fontWeight: 500 }}>Historial</div>
      <input placeholder="🔍  Buscar producto..." value={busqueda} onChange={e => setBusqueda(e.target.value)} />
      <div style={{ display: "flex", gap: 8 }}>
        {["todo", "compra", "venta"].map(f => (
          <button key={f} className={`filter-pill ${filtro === f ? "active" : ""}`} onClick={() => setFiltro(f)}>
            {f === "todo" ? "Todo" : f}
          </button>
        ))}
      </div>
      <div style={{ fontFamily: "Outfit, sans-serif", fontSize: 12, color: "#b8a898" }}>{filtradas.length} registro{filtradas.length !== 1 ? "s" : ""}</div>
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {filtradas.length === 0 && (
          <div className="empty-state">
            <div className="empty-icon">◎</div>
            <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 20, color: "#a89888" }}>Sin resultados</div>
          </div>
        )}
        {filtradas.map(t => (
          <div key={t.id} className="trans-row" style={{ flexWrap: "wrap" }}>
            <div style={{ width: 38, height: 38, borderRadius: 10, background: t.tipo === "venta" ? "#fdf0ed" : "#edf7f0", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 17, flexShrink: 0 }}>
              {t.categoria === "Perfume" ? "🌸" : "👕"}
            </div>
            <div style={{ flex: 1, minWidth: 130 }}>
              <div style={{ display: "flex", gap: 5, flexWrap: "wrap", marginBottom: 4 }}>
                <span className={`tag tag-${t.tipo}`}>{t.tipo}</span>
                <span className={`tag tag-${t.categoria.toLowerCase()}`}>{t.categoria}</span>
              </div>
              <div style={{ fontFamily: "Outfit, sans-serif", fontSize: 14, fontWeight: 500 }}>{t.nombre}</div>
              <div style={{ fontFamily: "Outfit, sans-serif", fontSize: 11, color: "#b8a898", marginTop: 2 }}>
                {t.fecha} · {t.cantidad} ud{t.cantidad > 1 ? "s" : ""} × €{parseFloat(t.precio).toFixed(2)}
              </div>
              {t.notas && <div style={{ fontFamily: "Outfit, sans-serif", fontSize: 11, color: "#c8b8a8", marginTop: 2, fontStyle: "italic" }}>{t.notas}</div>}
            </div>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 6 }}>
              <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 18, fontWeight: 600, color: t.tipo === "venta" ? "#e8725a" : "#2e7d52" }}>
                {t.tipo === "venta" ? "+" : "-"}€{(t.precio * t.cantidad).toFixed(2)}
              </div>
              <button className="btn btn-ghost" style={{ padding: "4px 10px", fontSize: 12 }} onClick={() => onDelete(t.id)}>✕</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function StockView({ stock, setStock }) {
  const [editId, setEditId] = useState(null);
  const [editCant, setEditCant] = useState("");

  const guardarEdit = (id) => {
    setStock(prev => prev.map(s => s.id === id ? { ...s, cantidad: parseInt(editCant) || 0 } : s).filter(s => s.cantidad > 0));
    setEditId(null);
  };

  const total = stock.reduce((a, s) => a + s.cantidad, 0);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <div>
        <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 26, fontWeight: 500 }}>Stock</div>
        <div style={{ fontFamily: "Outfit, sans-serif", fontSize: 12, color: "#b8a898", marginTop: 2 }}>{total} unidades · {stock.length} productos</div>
      </div>

      {stock.length === 0 && (
        <div className="empty-state">
          <div className="empty-icon">▦</div>
          <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 22, color: "#a89888" }}>Stock vacío</div>
          <div style={{ fontFamily: "Outfit, sans-serif", fontSize: 13, marginTop: 6, color: "#c8b8a8" }}>Las compras añaden stock automáticamente</div>
        </div>
      )}

      {stock.map(s => (
        <div key={s.id} className="card card-hover" style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div style={{ width: 44, height: 44, borderRadius: 12, background: s.categoria === "Perfume" ? "#f3eef8" : "#edf3fc", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, flexShrink: 0 }}>
            {s.categoria === "Perfume" ? "🌸" : "👕"}
          </div>
          <div style={{ flex: 1 }}>
            <span className={`tag tag-${s.categoria.toLowerCase()}`} style={{ marginBottom: 4, display: "inline-block" }}>{s.categoria}</span>
            <div style={{ fontFamily: "Outfit, sans-serif", fontSize: 14, fontWeight: 500 }}>{s.nombre}</div>
            {s.precioCoste && <div style={{ fontFamily: "Outfit, sans-serif", fontSize: 11, color: "#b8a898", marginTop: 2 }}>Coste: €{parseFloat(s.precioCoste).toFixed(2)}</div>}
          </div>
          {editId === s.id ? (
            <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
              <input type="number" value={editCant} onChange={e => setEditCant(e.target.value)} style={{ width: "72px !important" }} />
              <button className="btn btn-coral" style={{ padding: "7px 12px", fontSize: 13, whiteSpace: "nowrap" }} onClick={() => guardarEdit(s.id)}>OK</button>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 6 }}>
              <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 30, fontWeight: 600, color: s.cantidad <= 2 ? "#c85030" : "#1a1a1a", lineHeight: 1 }}>{s.cantidad}</div>
              {s.cantidad <= 2 && <div style={{ fontFamily: "Outfit, sans-serif", fontSize: 10, color: "#e8725a", fontWeight: 600, letterSpacing: "0.06em" }}>BAJO</div>}
              <button className="btn btn-outline" style={{ padding: "4px 10px", fontSize: 11, fontFamily: "Outfit, sans-serif" }} onClick={() => { setEditId(s.id); setEditCant(s.cantidad); }}>Editar</button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
