import { useState, createContext, useContext, useCallback } from "react";

// ─── SVG Icons ───────────────────────────────────────────────
const PATHS = {
  "layout-dashboard":"M3 5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zm0 10a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zm10-10a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2zm0 10a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2z",
  "list":"M4 6h16M4 12h16M4 18h16",
  "package":"M12 3l8 4.5v9L12 21l-8-4.5v-9zm0 0v9m8-4.5-8 4.5-8-4.5",
  "chart-bar":"M3 12h4v9H3zm7-6h4v15h-4zm7-3h4v18h-4z",
  "users":"M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm8 4a3 3 0 0 1 3 3v2M15 7a4 4 0 0 1 0 8",
  "wallet":"M3 7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zm14 5h.01",
  "building-bank":"M3 21h18M3 10h18M5 6l7-3 7 3M4 10v11M20 10v11M8 14v3M12 14v3M16 14v3",
  "arrow-down-circle":"M12 2a10 10 0 1 1 0 20A10 10 0 0 1 12 2zm0 6v8m-4-4 4 4 4-4",
  "arrow-up-circle":"M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zm0-6V8m4 4-4-4-4 4",
  "cash":"M3 9a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zm9 3.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM7 10h.01M17 14h.01",
  "arrows-exchange":"M7 4l-4 4 4 4m6-8h-6m4 12 4 4 4-4m-10 0h6",
  "minus-circle":"M12 2a10 10 0 1 1 0 20A10 10 0 0 1 12 2zm-4 0h8",
  "trending-up":"M3 17l6-6 4 4 8-8M14 7h7v7",
  "shield-check":"M12 3l8 4v5c0 4.4-3.4 8.5-8 9.9C7.4 20.5 4 16.4 4 12V7zm-2 7 2 2 4-4",
  "user-circle":"M12 2a10 10 0 1 1 0 20A10 10 0 0 1 12 2zm0 6a3 3 0 1 1 0 6 3 3 0 0 1 0-6zM6.2 18.4a7 7 0 0 1 11.6 0",
  "device-mobile":"M7 4a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2zm5 13h.01",
  "device-laptop":"M3 16V6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10H3zm18 2H3",
  "check-circle":"M12 2a10 10 0 1 1 0 20A10 10 0 0 1 12 2zm-3 6 3 3 6-6",
  "clock":"M12 2a10 10 0 1 1 0 20A10 10 0 0 1 12 2zm0 4v6l4 2",
  "chart-pie":"M12 12 3.5 5.6A10 10 0 1 0 12 2v10z",
  "arrow-up-right":"M7 17 17 7M7 7h10v10",
  "plus":"M12 5v14M5 12h14",
  "x":"M18 6 6 18M6 6l12 12",
  "trash":"M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6",
  "alert-triangle":"M12 9v4m0 3h.01M10.3 3.6 2 20h20L13.7 3.6a2 2 0 0 0-3.4 0z",
  "logout":"M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9",
  "settings":"M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zm7.07-1.93a7 7 0 0 0 .09-1.07 7 7 0 0 0-.09-1.07l2.07-1.62a.5.5 0 0 0 .11-.63l-1.96-3.39a.5.5 0 0 0-.61-.22l-2.44.98a7.4 7.4 0 0 0-1.84-1.06l-.37-2.6A.49.49 0 0 0 14 3h-4a.49.49 0 0 0-.49.42l-.37 2.6a7.4 7.4 0 0 0-1.84 1.06l-2.44-.98a.49.49 0 0 0-.61.22L2.29 9.71a.48.48 0 0 0 .11.63l2.07 1.62a7.3 7.3 0 0 0 0 2.14l-2.07 1.62a.48.48 0 0 0-.11.63l1.96 3.39c.12.22.38.3.61.22l2.44-.98c.57.41 1.19.75 1.84 1.06l.37 2.6c.06.25.28.42.49.42h4c.27 0 .47-.17.49-.42l.37-2.6a7.4 7.4 0 0 0 1.84-1.06l2.44.98c.23.08.49 0 .61-.22l1.96-3.39a.48.48 0 0 0-.11-.63z",
  "user-plus":"M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM19 8v6M22 11h-6",
  "building":"M3 21h18M3 7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v14H3zm5 0v-5h4v5",
  "eye":"M1 12S5 4 12 4s11 8 11 8-4 8-11 8S1 12 1 12zm11 3a3 3 0 1 0 0-6 3 3 0 0 0 0 6z",
  "eye-off":"M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24M1 1l22 22",
  "chevron-right":"M9 18l6-6-6-6",
  "shield":"M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z",
  "key":"M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0 3 3L22 7l-3-3m-3.5 3.5L19 4",
};
const Ic = ({ n, s = 15 }) => {
  const d = PATHS[n]; if (!d) return null;
  return <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" style={{display:"inline-block",flexShrink:0}} aria-hidden>{d.split(/(?=M)/).map((seg,i)=><path key={i} d={seg.trim()}/>)}</svg>;
};

// ─── Helpers ─────────────────────────────────────────────────
const fmt = n => `₡${Number(n||0).toLocaleString("es-CR")}`;
const fmtD = d => { try { return new Date(d+"T12:00:00").toLocaleDateString("es-CR",{day:"2-digit",month:"short",year:"numeric"}); } catch { return d; } };
const today = () => new Date().toISOString().slice(0,10);
const uid = () => Math.random().toString(36).slice(2,9);

// ─── Mock DB ──────────────────────────────────────────────────
const PERMS_ADMIN = ["dashboard:ver","movimientos:ver","movimientos:crear","movimientos:editar","movimientos:eliminar","inventario:ver","inventario:crear","inventario:editar","inventario:eliminar","ganancias:ver","ganancias:crear","socios:ver","socios:crear","socios:editar","socios:eliminar","cuentas:ver","cuentas:crear","cuentas:editar","cuentas:eliminar","usuarios:ver","usuarios:invitar","usuarios:editar","usuarios:eliminar","sociedad:ver","sociedad:editar"];
const PERMS_ESTANDAR = ["dashboard:ver","movimientos:ver","movimientos:crear","movimientos:editar","inventario:ver","inventario:crear","inventario:editar","ganancias:ver","ganancias:crear","socios:ver","cuentas:ver","cuentas:crear","sociedad:ver"];
const PERMS_LECTURA = PERMS_ADMIN.filter(p=>p.endsWith(":ver"));

const ROLES_DEF = [
  { slug:"admin",        nombre:"Administrador",   perms: PERMS_ADMIN },
  { slug:"estandar",     nombre:"Usuario estándar",perms: PERMS_ESTANDAR },
  { slug:"solo_lectura", nombre:"Solo lectura",    perms: PERMS_LECTURA },
];

const MOVS_DEMO = [
  { id:1,fecha:"2024-01-10",tipo:"capital",descripcion:"Aporte inicial — MacBook Air M5",monto:470000 },
  { id:2,fecha:"2024-01-11",tipo:"compra",descripcion:"MacBook Air M5 #1",monto:470000,invId:1 },
  { id:3,fecha:"2024-01-20",tipo:"venta",descripcion:"Venta MacBook Air M5 #1",monto:560000,invId:1 },
  { id:4,fecha:"2024-02-01",tipo:"compra",descripcion:"MacBook Air M5 #2",monto:440000,invId:2,esReinv:true },
  { id:5,fecha:"2024-02-15",tipo:"venta",descripcion:"Venta MacBook Air M5 #2",monto:540000,invId:2 },
  { id:6,fecha:"2024-03-01",tipo:"capital",descripcion:"Inyección — iPhone 17 Pro Max",monto:510000 },
  { id:7,fecha:"2024-03-05",tipo:"compra",descripcion:"iPhone 17 Pro Max",monto:510000,invId:3 },
  { id:8,fecha:"2024-03-20",tipo:"venta",descripcion:"Venta iPhone 17 Pro Max",monto:630000,invId:3 },
];
const INV_DEMO = [
  { id:1,nombre:"MacBook Air M5 #1",costo:470000,venta:560000,estado:"vendido",fecha:"2024-01-11" },
  { id:2,nombre:"MacBook Air M5 #2",costo:440000,venta:540000,estado:"vendido",fecha:"2024-02-01",esReinv:true },
  { id:3,nombre:"iPhone 17 Pro Max",costo:510000,venta:630000,estado:"vendido",fecha:"2024-03-05" },
];

const initDB = () => ({
  usuarios: [
    { id:1, nombre:"Fabricio", email:"fabricio@demo.com", password:"demo123", avatar:"FA" },
    { id:2, nombre:"Pablo",    email:"pablo@demo.com",    password:"demo123", avatar:"PA" },
  ],
  sociedades: [
    { id:1, nombre:"Sociedad Fabricio & Pablo", descripcion:"Inversiones en tecnología", moneda:"CRC", creadoPor:1 },
  ],
  usuarios_sociedades: [
    { usuarioId:1, sociedadId:1, rol:"admin" },
    { usuarioId:2, sociedadId:1, rol:"estandar" },
  ],
  datos: {
    1: {
      socios: [{ id:1,nombre:"Fabricio",porcentaje:50,color:"#4F6EF7" },{ id:2,nombre:"Pablo",porcentaje:50,color:"#0EA5E9" }],
      cuentas: [{ id:1,nombre:"Capital de Inversión",tipo:"inversion",desc:"Reinversión" },{ id:2,nombre:"Fondo de Seguro",tipo:"seguro",desc:"Reserva" },{ id:3,nombre:"Retiro Personal",tipo:"personal",desc:"Distribución" }],
      movimientos: MOVS_DEMO,
      inventario: INV_DEMO,
    }
  }
});

// ─── Auth Context ─────────────────────────────────────────────
const AuthCtx = createContext(null);
const useAuth = () => useContext(AuthCtx);

// ─── UI Primitives ────────────────────────────────────────────
const css = `*{box-sizing:border-box;margin:0;padding:0}body{background:#F4F5F7;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;color:#0F172A}input,select,textarea{font-family:inherit;font-size:13px;color:#0F172A;background:#fff;border:1.5px solid #E2E6EA;border-radius:8px;padding:9px 12px;width:100%;outline:none;transition:border .15s}input:focus,select:focus{border-color:#4F6EF7;box-shadow:0 0 0 3px #4F6EF720}select{cursor:pointer;appearance:none;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%236B7280' stroke-width='2'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E");background-repeat:no-repeat;background-position:right 12px center;padding-right:32px}::-webkit-scrollbar{width:4px}::-webkit-scrollbar-thumb{background:#D1D5DB;border-radius:99px}`;

const Btn = ({ children, variant="primary", onClick, disabled, icon, full, small, style:sx }) => {
  const v = { primary:{background:"#4F6EF7",color:"#fff",border:"none"}, secondary:{background:"#F7F8FA",color:"#374151",border:"1.5px solid #E2E6EA"}, danger:{background:"#FEE2E2",color:"#DC2626",border:"none"}, ghost:{background:"transparent",color:"#4F6EF7",border:"1.5px solid #4F6EF7"} };
  return <button onClick={onClick} disabled={disabled} style={{display:"inline-flex",alignItems:"center",justifyContent:"center",gap:6,padding:small?"6px 12px":"9px 18px",borderRadius:9,fontSize:small?12:13,fontWeight:600,cursor:disabled?"not-allowed":"pointer",opacity:disabled?.5:1,width:full?"100%":undefined,...v[variant],...sx}}>{icon&&<Ic n={icon} s={small?13:14}/>}{children}</button>;
};

const Field = ({ label, hint, children, error }) => (
  <div style={{marginBottom:16}}>
    <div style={{display:"flex",justifyContent:"space-between",marginBottom:6}}>
      <label style={{fontSize:12,fontWeight:600,color:"#374151"}}>{label}</label>
      {hint&&<span style={{fontSize:11,color:"#9CA3AF"}}>{hint}</span>}
    </div>
    {children}
    {error&&<div style={{fontSize:11,color:"#DC2626",marginTop:4}}>{error}</div>}
  </div>
);

const Modal = ({ title, subtitle, onClose, children, width=440 }) => (
  <div style={{position:"fixed",inset:0,background:"rgba(15,23,42,.4)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:300,padding:16}}>
    <div style={{background:"#fff",borderRadius:16,width,maxWidth:"96vw",boxShadow:"0 20px 60px rgba(0,0,0,.15)",overflow:"hidden"}}>
      <div style={{padding:"20px 24px 16px",borderBottom:"1px solid #F1F3F5",display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
        <div>
          <div style={{fontSize:15,fontWeight:700,color:"#0F172A"}}>{title}</div>
          {subtitle&&<div style={{fontSize:12,color:"#9CA3AF",marginTop:2}}>{subtitle}</div>}
        </div>
        <button onClick={onClose} style={{background:"#F1F3F5",border:"none",borderRadius:8,width:30,height:30,display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer",color:"#6B7280",marginLeft:12}}><Ic n="x" s={16}/></button>
      </div>
      <div style={{padding:"20px 24px 24px"}}>{children}</div>
    </div>
  </div>
);

const BtnRow = ({ onCancel, onSave, saveLabel="Guardar", saveIcon, disabled }) => (
  <div style={{display:"flex",gap:10,marginTop:20}}>
    <Btn variant="secondary" onClick={onCancel} full>Cancelar</Btn>
    <Btn onClick={onSave} disabled={disabled} icon={saveIcon} full>{saveLabel}</Btn>
  </div>
);

const Stat = ({ label, value, accent, sub, icon }) => (
  <div style={{background:"#fff",border:"1px solid #F1F3F5",borderRadius:12,padding:"16px 18px"}}>
    <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
      <div>
        <div style={{fontSize:11,fontWeight:700,color:"#9CA3AF",textTransform:"uppercase",letterSpacing:.8,marginBottom:8}}>{label}</div>
        <div style={{fontSize:22,fontWeight:700,color:accent||"#0F172A",letterSpacing:-.5}}>{value}</div>
        {sub&&<div style={{fontSize:11,color:"#9CA3AF",marginTop:3}}>{sub}</div>}
      </div>
      {icon&&<div style={{width:36,height:36,borderRadius:10,background:"#F7F8FA",display:"flex",alignItems:"center",justifyContent:"center",color:"#9CA3AF"}}><Ic n={icon} s={18}/></div>}
    </div>
  </div>
);

const Badge = ({ label, color, bg }) => (
  <span style={{display:"inline-flex",alignItems:"center",gap:4,fontSize:11,fontWeight:700,color,background:bg,padding:"3px 9px",borderRadius:99,letterSpacing:.2,whiteSpace:"nowrap"}}>{label}</span>
);
const IcBox = ({ icon, color, bg }) => (
  <span style={{display:"inline-flex",alignItems:"center",justifyContent:"center",width:32,height:32,borderRadius:9,background:bg,color,flexShrink:0}}><Ic n={icon} s={14}/></span>
);

// ─── Auth Screen ──────────────────────────────────────────────
function AuthScreen({ db, setDb, onLogin }) {
  const [mode, setMode] = useState("login"); // login | register
  const [form, setForm] = useState({});
  const [err, setErr] = useState("");
  const [showPw, setShowPw] = useState(false);
  const upd = (k,v) => setForm(f=>({...f,[k]:v}));

  const doLogin = () => {
    const u = db.usuarios.find(x=>x.email===form.email && x.password===form.password);
    if (!u) { setErr("Email o contraseña incorrectos"); return; }
    onLogin(u);
  };

  const doRegister = () => {
    if (!form.nombre||!form.email||!form.password) { setErr("Completá todos los campos"); return; }
    if (db.usuarios.find(x=>x.email===form.email)) { setErr("Este email ya está registrado"); return; }
    const newUser = { id: db.usuarios.length+1, nombre:form.nombre, email:form.email, password:form.password, avatar: form.nombre.split(" ").map(w=>w[0]).join("").toUpperCase().slice(0,2) };
    let newDb = { ...db, usuarios:[...db.usuarios, newUser] };

    if (form.crearSociedad && form.nombreSociedad) {
      const sid = Object.keys(newDb.datos).length+1;
      const nuevaSoc = { id:sid, nombre:form.nombreSociedad, descripcion:form.descSociedad||"", moneda:"CRC", creadoPor:newUser.id };
      newDb = {
        ...newDb,
        sociedades: [...newDb.sociedades, nuevaSoc],
        usuarios_sociedades: [...newDb.usuarios_sociedades, { usuarioId:newUser.id, sociedadId:sid, rol:"admin" }],
        datos: { ...newDb.datos, [sid]:{ socios:[], cuentas:[{ id:1,nombre:"Capital de Inversión",tipo:"inversion",desc:"" },{ id:2,nombre:"Fondo de Seguro",tipo:"seguro",desc:"" },{ id:3,nombre:"Retiro Personal",tipo:"personal",desc:"" }], movimientos:[], inventario:[] } }
      };
    }
    setDb(newDb);
    onLogin(newUser);
  };

  return (
    <div style={{minHeight:"100vh",display:"flex",alignItems:"center",justifyContent:"center",background:"linear-gradient(135deg,#F0F4FF 0%,#F7F8FA 100%)"}}>
      <div style={{width:420,background:"#fff",borderRadius:20,boxShadow:"0 4px 40px rgba(79,110,247,.10)",overflow:"hidden"}}>
        <div style={{background:"#4F6EF7",padding:"32px 32px 28px",textAlign:"center"}}>
          <div style={{width:52,height:52,borderRadius:14,background:"rgba(255,255,255,.2)",display:"flex",alignItems:"center",justifyContent:"center",margin:"0 auto 14px",color:"#fff"}}><Ic n="building-bank" s={26}/></div>
          <div style={{fontSize:20,fontWeight:700,color:"#fff",letterSpacing:-.3}}>ERP Sociedades</div>
          <div style={{fontSize:13,color:"rgba(255,255,255,.75)",marginTop:4}}>{mode==="login"?"Accedé a tu cuenta":"Creá tu cuenta"}</div>
        </div>
        <div style={{padding:"28px 32px 32px"}}>
          <div style={{display:"flex",background:"#F7F8FA",borderRadius:10,padding:4,marginBottom:24}}>
            {[["login","Iniciar sesión"],["register","Registrarse"]].map(([m,l])=>(
              <button key={m} onClick={()=>{setMode(m);setErr("");setForm({});}} style={{flex:1,padding:"7px",borderRadius:8,border:"none",background:mode===m?"#fff":"transparent",color:mode===m?"#0F172A":"#6B7280",fontSize:13,fontWeight:mode===m?700:400,cursor:"pointer",boxShadow:mode===m?"0 1px 4px rgba(0,0,0,.08)":"none",transition:"all .15s"}}>{l}</button>
            ))}
          </div>

          {mode==="register"&&<Field label="Nombre completo"><input value={form.nombre||""} onChange={e=>upd("nombre",e.target.value)} placeholder="Tu nombre"/></Field>}
          <Field label="Correo electrónico"><input type="email" value={form.email||""} onChange={e=>upd("email",e.target.value)} placeholder="email@ejemplo.com"/></Field>
          <Field label="Contraseña">
            <div style={{position:"relative"}}>
              <input type={showPw?"text":"password"} value={form.password||""} onChange={e=>upd("password",e.target.value)} placeholder="••••••••" style={{paddingRight:40}}/>
              <button onClick={()=>setShowPw(!showPw)} style={{position:"absolute",right:10,top:"50%",transform:"translateY(-50%)",background:"none",border:"none",cursor:"pointer",color:"#9CA3AF",display:"flex"}}><Ic n={showPw?"eye-off":"eye"} s={16}/></button>
            </div>
          </Field>

          {mode==="register"&&<>
            <div style={{marginBottom:16}}>
              <label style={{display:"flex",alignItems:"center",gap:9,fontSize:13,cursor:"pointer",color:"#374151",fontWeight:500}}>
                <input type="checkbox" checked={form.crearSociedad||false} onChange={e=>upd("crearSociedad",e.target.checked)} style={{width:"auto",accentColor:"#4F6EF7"}}/>
                Crear una nueva sociedad
              </label>
            </div>
            {form.crearSociedad&&<div style={{background:"#F0F4FF",borderRadius:10,padding:"14px 16px",marginBottom:16}}>
              <Field label="Nombre de la sociedad"><input value={form.nombreSociedad||""} onChange={e=>upd("nombreSociedad",e.target.value)} placeholder="Ej: Sociedad Fabricio & Pablo"/></Field>
              <Field label="Descripción" hint="Opcional"><input value={form.descSociedad||""} onChange={e=>upd("descSociedad",e.target.value)} placeholder="Ej: Inversiones en tecnología"/></Field>
            </div>}
          </>}

          {err&&<div style={{background:"#FEE2E2",color:"#DC2626",fontSize:12,fontWeight:500,padding:"8px 12px",borderRadius:8,marginBottom:16}}>{err}</div>}

          <Btn onClick={mode==="login"?doLogin:doRegister} full icon={mode==="login"?"key":"user-plus"}>{mode==="login"?"Iniciar sesión":"Crear cuenta"}</Btn>

          {mode==="login"&&<div style={{marginTop:16,padding:"10px 12px",background:"#F0F4FF",borderRadius:9,fontSize:12,color:"#4F6EF7"}}>
            <b>Demo:</b> fabricio@demo.com · pablo@demo.com — contraseña: <b>demo123</b>
          </div>}
        </div>
      </div>
    </div>
  );
}

// ─── Society Picker ───────────────────────────────────────────
function SociedadPicker({ db, setDb, user, onSelect }) {
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({});
  const upd = (k,v) => setForm(f=>({...f,[k]:v}));

  const misSociedades = db.usuarios_sociedades
    .filter(us=>us.usuarioId===user.id)
    .map(us=>({ ...db.sociedades.find(s=>s.id===us.sociedadId), rol:us.rol }))
    .filter(Boolean);

  const crearSociedad = () => {
    if(!form.nombre) return;
    const sid = Math.max(...db.sociedades.map(s=>s.id),0)+1;
    const nueva = { id:sid,nombre:form.nombre,descripcion:form.desc||"",moneda:"CRC",creadoPor:user.id };
    setDb(d=>({
      ...d,
      sociedades:[...d.sociedades,nueva],
      usuarios_sociedades:[...d.usuarios_sociedades,{usuarioId:user.id,sociedadId:sid,rol:"admin"}],
      datos:{...d.datos,[sid]:{socios:[],cuentas:[{id:1,nombre:"Capital de Inversión",tipo:"inversion",desc:""},{id:2,nombre:"Fondo de Seguro",tipo:"seguro",desc:""},{id:3,nombre:"Retiro Personal",tipo:"personal",desc:""}],movimientos:[],inventario:[]}}
    }));
    setModal(false); setForm({});
  };

  const ROL_BADGE = { admin:{label:"Admin",color:"#4F6EF7",bg:"#EEF1FE"}, estandar:{label:"Estándar",color:"#0EA5E9",bg:"#E0F2FE"}, solo_lectura:{label:"Lectura",color:"#6B7280",bg:"#F3F4F6"} };

  return (
    <div style={{minHeight:"100vh",background:"#F4F5F7",display:"flex",flexDirection:"column"}}>
      <div style={{background:"#fff",borderBottom:"1px solid #F1F3F5",padding:"14px 32px",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
        <div style={{display:"flex",alignItems:"center",gap:10}}>
          <div style={{width:36,height:36,borderRadius:10,background:"#4F6EF7",display:"flex",alignItems:"center",justifyContent:"center",color:"#fff"}}><Ic n="building-bank" s={18}/></div>
          <span style={{fontWeight:700,fontSize:15}}>ERP Sociedades</span>
        </div>
        <div style={{display:"flex",alignItems:"center",gap:12}}>
          <div style={{display:"flex",alignItems:"center",gap:8}}>
            <div style={{width:32,height:32,borderRadius:8,background:"#EEF1FE",display:"flex",alignItems:"center",justifyContent:"center",fontSize:12,fontWeight:700,color:"#4F6EF7"}}>{user.avatar}</div>
            <span style={{fontSize:13,fontWeight:500}}>{user.nombre}</span>
          </div>
          <Btn variant="secondary" small icon="logout" onClick={()=>window.location.reload()}>Salir</Btn>
        </div>
      </div>
      <div style={{flex:1,padding:"40px 32px",maxWidth:700,margin:"0 auto",width:"100%"}}>
        <div style={{marginBottom:28}}>
          <div style={{fontSize:22,fontWeight:700,letterSpacing:-.4,marginBottom:4}}>Mis sociedades</div>
          <div style={{fontSize:13,color:"#9CA3AF"}}>Seleccioná la sociedad con la que querés trabajar</div>
        </div>
        <div style={{display:"grid",gap:12,marginBottom:20}}>
          {misSociedades.map(s=>{
            const rb = ROL_BADGE[s.rol]||ROL_BADGE.estandar;
            const numMovs = (db.datos[s.id]?.movimientos||[]).length;
            return (
              <div key={s.id} onClick={()=>onSelect(s)} style={{background:"#fff",border:"1px solid #F1F3F5",borderRadius:14,padding:"18px 20px",display:"flex",alignItems:"center",gap:16,cursor:"pointer",transition:"box-shadow .15s,border .15s"}}
                onMouseEnter={e=>{e.currentTarget.style.boxShadow="0 4px 20px rgba(79,110,247,.12)";e.currentTarget.style.borderColor="#C7D2FE"}}
                onMouseLeave={e=>{e.currentTarget.style.boxShadow="none";e.currentTarget.style.borderColor="#F1F3F5"}}>
                <div style={{width:46,height:46,borderRadius:12,background:"#EEF1FE",display:"flex",alignItems:"center",justifyContent:"center",color:"#4F6EF7",flexShrink:0}}><Ic n="building" s={22}/></div>
                <div style={{flex:1}}>
                  <div style={{fontSize:15,fontWeight:700,color:"#0F172A"}}>{s.nombre}</div>
                  <div style={{fontSize:12,color:"#9CA3AF",marginTop:2}}>{s.descripcion||"Sin descripción"} · {numMovs} movimientos</div>
                </div>
                <div style={{display:"flex",alignItems:"center",gap:10}}>
                  <Badge label={rb.label} color={rb.color} bg={rb.bg}/>
                  <div style={{color:"#C7D2DB"}}><Ic n="chevron-right" s={18}/></div>
                </div>
              </div>
            );
          })}
        </div>
        <button onClick={()=>setModal(true)} style={{width:"100%",padding:"14px",background:"none",border:"1.5px dashed #C7D2DB",borderRadius:14,color:"#9CA3AF",fontSize:13,fontWeight:600,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",gap:8,transition:"all .15s"}}
          onMouseEnter={e=>{e.currentTarget.style.borderColor="#4F6EF7";e.currentTarget.style.color="#4F6EF7"}}
          onMouseLeave={e=>{e.currentTarget.style.borderColor="#C7D2DB";e.currentTarget.style.color="#9CA3AF"}}>
          <Ic n="plus" s={16}/> Nueva sociedad
        </button>
      </div>
      {modal&&<Modal title="Nueva sociedad" subtitle="Quedarás como administrador automáticamente" onClose={()=>{setModal(false);setForm({})}}>
        <Field label="Nombre de la sociedad"><input value={form.nombre||""} onChange={e=>upd("nombre",e.target.value)} placeholder="Ej: Sociedad Fabricio & Pablo"/></Field>
        <Field label="Descripción" hint="Opcional"><input value={form.desc||""} onChange={e=>upd("desc",e.target.value)} placeholder="Ej: Inversiones en tecnología"/></Field>
        <BtnRow onCancel={()=>{setModal(false);setForm({})}} onSave={crearSociedad} saveLabel="Crear sociedad" saveIcon="building" disabled={!form.nombre}/>
      </Modal>}
    </div>
  );
}

// ─── Main App ─────────────────────────────────────────────────
const TIPO_META = {
  capital:  {label:"Capital",  color:"#4F6EF7",bg:"#EEF1FE",icon:"building-bank"},
  compra:   {label:"Compra",   color:"#F59E0B",bg:"#FEF3C7",icon:"arrow-down-circle"},
  venta:    {label:"Venta",    color:"#10B981",bg:"#D1FAE5",icon:"arrow-up-circle"},
  retiro:   {label:"Retiro",   color:"#8B5CF6",bg:"#EDE9FE",icon:"cash"},
  traslado: {label:"Traslado", color:"#0EA5E9",bg:"#E0F2FE",icon:"arrows-exchange"},
  gasto:    {label:"Gasto",    color:"#EF4444",bg:"#FEE2E2",icon:"minus-circle"},
};
const CUENTA_ICONS = {inversion:"trending-up",seguro:"shield-check",personal:"user-circle",otro:"wallet"};
const TABS_DEF = [
  {id:"dashboard",label:"Resumen",icon:"layout-dashboard",perm:"dashboard:ver"},
  {id:"movimientos",label:"Movimientos",icon:"list",perm:"movimientos:ver"},
  {id:"inventario",label:"Inventario",icon:"package",perm:"inventario:ver"},
  {id:"ganancias",label:"Ganancias",icon:"chart-bar",perm:"ganancias:ver"},
  {id:"socios",label:"Socios",icon:"users",perm:"socios:ver"},
  {id:"cuentas",label:"Cuentas",icon:"wallet",perm:"cuentas:ver"},
  {id:"equipo",label:"Equipo",icon:"shield",perm:"usuarios:ver"},
];

function MainApp({ db, setDb, user, sociedad, rol, onChangeSociedad }) {
  const perms = ROLES_DEF.find(r=>r.slug===rol)?.perms || [];
  const can = useCallback((p)=>perms.includes(p),[perms]);

  const data = db.datos[sociedad.id];
  const updData = (key, val) => setDb(d=>({...d,datos:{...d.datos,[sociedad.id]:{...d.datos[sociedad.id],[key]:val}}}));

  const [tab, setTab] = useState("dashboard");
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({});
  const [confirm, setConfirm] = useState(null);
  const upd = (k,v) => setForm(f=>({...f,[k]:v}));
  const closeModal = () => { setModal(null); setForm({}); };

  const movs = data.movimientos;
  const inv  = data.inventario;
  const socios = data.socios;
  const cuentas = data.cuentas;

  const saldoCaja = movs.reduce((a,m)=>["venta","capital"].includes(m.tipo)?a+m.monto:["compra","retiro","gasto","traslado"].includes(m.tipo)?a-m.monto:a,0);
  const capitalTotal = movs.filter(m=>m.tipo==="capital").reduce((a,m)=>a+m.monto,0);
  const ganancias = inv.filter(i=>i.estado==="vendido"&&i.venta).reduce((a,i)=>a+(i.venta-i.costo),0);
  const retirado = movs.filter(m=>m.tipo==="retiro").reduce((a,m)=>a+m.monto,0);
  const gananciasPendientes = ganancias - retirado;
  const roi = capitalTotal>0?((ganancias/capitalTotal)*100).toFixed(1):"0.0";
  const stockActual = inv.filter(i=>i.estado==="en_stock");

  const retirosPorSocio = socios.map(s=>{
    const ret = movs.filter(m=>m.tipo==="retiro"&&m.socioId===s.id).reduce((a,m)=>a+m.monto,0);
    const asignado = ganancias*s.porcentaje/100;
    return {...s,retirado:ret,asignado,pendiente:asignado-ret};
  });

  const saldoCuenta = (cid) => movs.reduce((a,m)=>{
    if(m.tipo==="retiro"&&m.cuentaId===cid) return a+m.monto;
    if(m.tipo==="traslado"&&m.cuentaDestinoId===cid) return a+m.monto;
    if(m.tipo==="traslado"&&m.cuentaOrigenId===cid) return a-m.monto;
    return a;
  },0);

  const addMov = (m) => {
    const id = Math.max(...movs.map(x=>x.id),0)+1;
    const nuevo = {...m,id,fecha:m.fecha||today()};
    const newMovs = [...movs,nuevo];
    let newInv = inv;
    if(m.tipo==="compra"){
      const iid = Math.max(...inv.map(x=>x.id),0)+1;
      newInv = [...inv,{id:iid,nombre:m.producto||m.descripcion,costo:m.monto,venta:null,estado:"en_stock",fecha:m.fecha||today(),esReinv:m.esReinv||false}];
    }
    if(m.tipo==="venta"&&m.invId){
      newInv = inv.map(i=>i.id===m.invId?{...i,estado:"vendido",venta:m.monto}:i);
    }
    updData("movimientos",newMovs);
    updData("inventario",newInv);
  };

  const eliminarCuenta = (cid) => {
    const s = saldoCuenta(cid); const c = cuentas.find(x=>x.id===cid);
    if(s>0) setConfirm({type:"cuenta_saldo",id:cid,nombre:c?.nombre,saldo:s});
    else setConfirm({type:"cuenta",id:cid,nombre:c?.nombre});
  };

  // Equipo
  const miembros = db.usuarios_sociedades.filter(us=>us.sociedadId===sociedad.id).map(us=>({
    ...db.usuarios.find(u=>u.id===us.usuarioId),
    rol:us.rol
  })).filter(Boolean);

  const tabs = TABS_DEF.filter(t=>can(t.perm));

  const ROL_BADGE = {admin:{label:"Administrador",color:"#4F6EF7",bg:"#EEF1FE"},estandar:{label:"Estándar",color:"#0EA5E9",bg:"#E0F2FE"},solo_lectura:{label:"Solo lectura",color:"#6B7280",bg:"#F3F4F6"}};

  return (
    <div style={{minHeight:"100vh",background:"#F4F5F7",display:"flex",flexDirection:"column"}}>
      {/* Topbar */}
      <div style={{background:"#fff",borderBottom:"1px solid #F1F3F5",padding:"0 28px",display:"flex",alignItems:"center",height:56,gap:16,position:"sticky",top:0,zIndex:100}}>
        <div style={{display:"flex",alignItems:"center",gap:10,flexShrink:0}}>
          <div style={{width:32,height:32,borderRadius:9,background:"#4F6EF7",display:"flex",alignItems:"center",justifyContent:"center",color:"#fff"}}><Ic n="building-bank" s={16}/></div>
          <span style={{fontWeight:700,fontSize:14,color:"#0F172A"}}>ERP</span>
        </div>
        <div style={{display:"flex",alignItems:"center",gap:6,fontSize:13,color:"#9CA3AF"}}>
          <Ic n="chevron-right" s={14}/>
          <button onClick={onChangeSociedad} style={{fontWeight:600,color:"#0F172A",background:"none",border:"none",cursor:"pointer",fontSize:13,padding:"4px 8px",borderRadius:7,transition:"background .12s"}}
            onMouseEnter={e=>e.currentTarget.style.background="#F7F8FA"}
            onMouseLeave={e=>e.currentTarget.style.background="none"}>
            {sociedad.nombre}
          </button>
        </div>
        <div style={{flex:1}}/>
        <Badge label={ROL_BADGE[rol]?.label||rol} color={ROL_BADGE[rol]?.color||"#6B7280"} bg={ROL_BADGE[rol]?.bg||"#F3F4F6"}/>
        <div style={{display:"flex",alignItems:"center",gap:8}}>
          <div style={{width:32,height:32,borderRadius:8,background:"#EEF1FE",display:"flex",alignItems:"center",justifyContent:"center",fontSize:11,fontWeight:700,color:"#4F6EF7"}}>{user.avatar}</div>
          <span style={{fontSize:13,fontWeight:600}}>{user.nombre}</span>
        </div>
        <Btn variant="secondary" small icon="logout" onClick={onChangeSociedad}>Cambiar</Btn>
      </div>

      <div style={{maxWidth:960,margin:"0 auto",padding:"24px 24px 3rem",width:"100%"}}>
        {/* Tab nav */}
        <div style={{display:"flex",gap:1,marginBottom:24,background:"#EAECF0",padding:4,borderRadius:12,width:"fit-content",flexWrap:"wrap"}}>
          {tabs.map(t=>(
            <button key={t.id} onClick={()=>setTab(t.id)} style={{display:"flex",alignItems:"center",gap:6,padding:"6px 14px",borderRadius:9,border:"none",background:tab===t.id?"#fff":"transparent",color:tab===t.id?"#0F172A":"#6B7280",fontSize:13,fontWeight:tab===t.id?700:400,cursor:"pointer",boxShadow:tab===t.id?"0 1px 4px rgba(0,0,0,.08)":"none",whiteSpace:"nowrap",transition:"all .15s"}}>
              <Ic n={t.icon} s={14}/>{t.label}
            </button>
          ))}
          {can("movimientos:crear")&&<button onClick={()=>{setForm({fecha:today()});setModal("retiro");}} style={{display:"flex",alignItems:"center",gap:6,padding:"6px 14px",borderRadius:9,border:"none",background:"#4F6EF7",color:"#fff",fontSize:13,fontWeight:700,cursor:"pointer",marginLeft:6,whiteSpace:"nowrap"}}>
            <Ic n="arrow-up-right" s={14}/>Registrar retiro
          </button>}
        </div>

        {/* ── DASHBOARD ── */}
        {tab==="dashboard"&&<>
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(160px,1fr))",gap:10,marginBottom:18}}>
            <Stat label="Saldo en caja" value={fmt(saldoCaja)} accent={saldoCaja>=0?"#10B981":"#EF4444"} icon="cash"/>
            <Stat label="Capital invertido" value={fmt(capitalTotal)} icon="building-bank"/>
            <Stat label="Ganancias" value={fmt(ganancias)} accent="#10B981" sub={`ROI ${roi}%`} icon="trending-up"/>
            <Stat label="Por distribuir" value={fmt(gananciasPendientes)} accent="#4F6EF7" icon="chart-pie"/>
            <Stat label="Total retirado" value={fmt(retirado)} icon="arrow-up-right"/>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"1.4fr 1fr",gap:14}}>
            <div style={{background:"#fff",border:"1px solid #F1F3F5",borderRadius:14,overflow:"hidden"}}>
              <div style={{padding:"14px 18px",borderBottom:"1px solid #F7F8FA",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                <span style={{fontSize:13,fontWeight:700}}>Últimos movimientos</span>
                <button onClick={()=>setTab("movimientos")} style={{fontSize:12,color:"#4F6EF7",background:"none",border:"none",cursor:"pointer",fontWeight:600}}>Ver todos</button>
              </div>
              {[...movs].reverse().slice(0,7).map((m,i,arr)=>{
                const meta=TIPO_META[m.tipo]||TIPO_META.gasto;
                const esE=["venta","capital"].includes(m.tipo);
                return <div key={m.id} style={{display:"flex",alignItems:"center",gap:12,padding:"11px 18px",borderBottom:i<arr.length-1?"1px solid #F7F8FA":"none"}}>
                  <IcBox icon={meta.icon} color={meta.color} bg={meta.bg}/>
                  <div style={{flex:1,minWidth:0}}>
                    <div style={{fontSize:13,fontWeight:600,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{m.descripcion}</div>
                    <div style={{fontSize:11,color:"#9CA3AF",marginTop:1}}>{fmtD(m.fecha)}</div>
                  </div>
                  <div style={{fontSize:13,fontWeight:700,color:esE?"#10B981":"#EF4444",flexShrink:0}}>{esE?"+":"−"}{fmt(m.monto)}</div>
                </div>;
              })}
              {movs.length===0&&<div style={{padding:"32px",textAlign:"center",color:"#9CA3AF",fontSize:13}}>Sin movimientos registrados</div>}
            </div>
            <div style={{display:"flex",flexDirection:"column",gap:12}}>
              <div style={{background:"#fff",border:"1px solid #F1F3F5",borderRadius:14,padding:"16px 18px",flex:1}}>
                <div style={{fontSize:13,fontWeight:700,marginBottom:16}}>Distribución de socios</div>
                {retirosPorSocio.length===0&&<div style={{fontSize:13,color:"#9CA3AF"}}>Sin socios registrados</div>}
                {retirosPorSocio.map(s=>(
                  <div key={s.id} style={{marginBottom:14}}>
                    <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:5}}>
                      <div style={{display:"flex",alignItems:"center",gap:7}}><div style={{width:9,height:9,borderRadius:"50%",background:s.color}}/><span style={{fontSize:13,fontWeight:700}}>{s.nombre}</span></div>
                      <span style={{fontSize:11,color:"#9CA3AF",fontWeight:600}}>{s.porcentaje}%</span>
                    </div>
                    <div style={{height:5,background:"#F1F3F5",borderRadius:99,overflow:"hidden"}}>
                      <div style={{height:"100%",borderRadius:99,background:s.color,width:`${s.asignado>0?Math.min(100,s.retirado/s.asignado*100):0}%`,transition:"width .4s"}}/>
                    </div>
                    <div style={{display:"flex",justifyContent:"space-between",marginTop:4,fontSize:11,color:"#9CA3AF"}}>
                      <span>Retirado {fmt(s.retirado)}</span>
                      <span style={{color:"#10B981",fontWeight:600}}>Pendiente {fmt(s.pendiente)}</span>
                    </div>
                  </div>
                ))}
              </div>
              <div style={{background:"#fff",border:"1px solid #F1F3F5",borderRadius:14,padding:"14px 18px"}}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                  <div>
                    <div style={{fontSize:11,fontWeight:700,color:"#9CA3AF",textTransform:"uppercase",letterSpacing:.8,marginBottom:4}}>Stock</div>
                    <div style={{fontSize:18,fontWeight:700}}>{stockActual.length} artículo{stockActual.length!==1?"s":""}</div>
                    <div style={{fontSize:12,color:"#9CA3AF",marginTop:2}}>{fmt(stockActual.reduce((a,i)=>a+i.costo,0))} en costo</div>
                  </div>
                  <div style={{width:44,height:44,borderRadius:12,background:"#EEF1FE",display:"flex",alignItems:"center",justifyContent:"center",color:"#4F6EF7"}}><Ic n="package" s={20}/></div>
                </div>
              </div>
            </div>
          </div>
        </>}

        {/* ── MOVIMIENTOS ── */}
        {tab==="movimientos"&&<>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16}}>
            <div style={{fontSize:13,color:"#9CA3AF",fontWeight:600}}>{movs.length} registros</div>
            {can("movimientos:crear")&&<Btn icon="plus" onClick={()=>{setForm({fecha:today()});setModal("movimiento");}}>Nuevo movimiento</Btn>}
          </div>
          <div style={{background:"#fff",border:"1px solid #F1F3F5",borderRadius:14,overflow:"hidden"}}>
            <table style={{width:"100%",borderCollapse:"collapse"}}>
              <thead><tr style={{background:"#F7F8FA"}}>{["Fecha","Tipo","Descripción","Monto"].map((h,i)=><th key={i} style={{padding:"10px 16px",textAlign:i===3?"right":"left",fontSize:11,fontWeight:700,color:"#9CA3AF",textTransform:"uppercase",letterSpacing:.8,borderBottom:"1px solid #F1F3F5"}}>{h}</th>)}</tr></thead>
              <tbody>
                {[...movs].reverse().map((m,i,arr)=>{
                  const meta=TIPO_META[m.tipo]||TIPO_META.gasto;
                  const esE=["venta","capital"].includes(m.tipo);
                  const socio=socios.find(s=>s.id===m.socioId);
                  const cDest=cuentas.find(c=>c.id===m.cuentaId);
                  const cOrig=cuentas.find(c=>c.id===m.cuentaOrigenId);
                  const cDes2=cuentas.find(c=>c.id===m.cuentaDestinoId);
                  return <tr key={m.id} style={{borderBottom:i<arr.length-1?"1px solid #F7F8FA":"none"}}
                    onMouseEnter={e=>e.currentTarget.style.background="#FAFBFC"}
                    onMouseLeave={e=>e.currentTarget.style.background="transparent"}>
                    <td style={{padding:"11px 16px",fontSize:12,color:"#9CA3AF",whiteSpace:"nowrap"}}>{fmtD(m.fecha)}</td>
                    <td style={{padding:"11px 16px"}}><Badge label={meta.label} color={meta.color} bg={meta.bg}/></td>
                    <td style={{padding:"11px 16px"}}>
                      <div style={{fontSize:13,fontWeight:600}}>{m.descripcion}</div>
                      <div style={{fontSize:11,color:"#9CA3AF",marginTop:1,display:"flex",gap:5}}>
                        {m.esReinv&&<span style={{color:"#8B5CF6",fontWeight:700}}>Reinversión</span>}
                        {socio&&<span>{socio.nombre}</span>}
                        {cDest&&<span>→ {cDest.nombre}</span>}
                        {cOrig&&cDes2&&<span>{cOrig.nombre} → {cDes2.nombre}</span>}
                      </div>
                    </td>
                    <td style={{padding:"11px 16px",textAlign:"right",fontSize:13,fontWeight:700,color:m.tipo==="traslado"?"#0EA5E9":esE?"#10B981":"#EF4444",whiteSpace:"nowrap"}}>
                      {m.tipo!=="traslado"&&(esE?"+":"−")}{fmt(m.monto)}
                    </td>
                  </tr>;
                })}
              </tbody>
            </table>
            {movs.length===0&&<div style={{padding:"32px",textAlign:"center",color:"#9CA3AF",fontSize:13}}>Sin movimientos registrados</div>}
          </div>
        </>}

        {/* ── INVENTARIO ── */}
        {tab==="inventario"&&<>
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(160px,1fr))",gap:10,marginBottom:18}}>
            <Stat label="En stock" value={stockActual.length} sub={fmt(stockActual.reduce((a,i)=>a+i.costo,0))} icon="package"/>
            <Stat label="Vendidos" value={inv.filter(i=>i.estado==="vendido").length} icon="check-circle"/>
            <Stat label="Ganancia total" value={fmt(ganancias)} accent="#10B981" icon="trending-up"/>
          </div>
          <div style={{background:"#fff",border:"1px solid #F1F3F5",borderRadius:14,overflow:"hidden"}}>
            {inv.map((item,i)=>{
              const g=item.venta?item.venta-item.costo:null;
              return <div key={item.id} style={{display:"flex",alignItems:"center",gap:14,padding:"14px 18px",borderBottom:i<inv.length-1?"1px solid #F7F8FA":"none"}}>
                <div style={{width:40,height:40,borderRadius:11,background:"#F7F8FA",display:"flex",alignItems:"center",justifyContent:"center",color:"#6B7280",flexShrink:0}}><Ic n={item.nombre.toLowerCase().includes("iphone")?"device-mobile":"device-laptop"} s={20}/></div>
                <div style={{flex:1,minWidth:0}}>
                  <div style={{display:"flex",alignItems:"center",gap:7,flexWrap:"wrap"}}>
                    <span style={{fontSize:14,fontWeight:700}}>{item.nombre}</span>
                    {item.esReinv&&<Badge label="Reinversión" color="#8B5CF6" bg="#EDE9FE"/>}
                  </div>
                  <div style={{fontSize:12,color:"#9CA3AF",marginTop:2}}>Costo {fmt(item.costo)} · {fmtD(item.fecha)}</div>
                </div>
                <div style={{textAlign:"right",flexShrink:0}}>
                  <Badge label={item.estado==="vendido"?"Vendido":"En stock"} color={item.estado==="vendido"?"#10B981":"#F59E0B"} bg={item.estado==="vendido"?"#D1FAE5":"#FEF3C7"}/>
                  {g!==null&&<div style={{fontSize:13,fontWeight:700,color:"#10B981",marginTop:5}}>+{fmt(g)}</div>}
                  {item.venta&&<div style={{fontSize:11,color:"#9CA3AF"}}>en {fmt(item.venta)}</div>}
                </div>
              </div>;
            })}
            {inv.length===0&&<div style={{padding:"32px",textAlign:"center",color:"#9CA3AF",fontSize:13}}>Sin artículos en inventario</div>}
          </div>
        </>}

        {/* ── GANANCIAS ── */}
        {tab==="ganancias"&&<>
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(160px,1fr))",gap:10,marginBottom:18}}>
            <Stat label="Ganancia bruta" value={fmt(ganancias)} accent="#10B981" sub={`ROI ${roi}%`} icon="trending-up"/>
            <Stat label="Distribuido" value={fmt(retirado)} icon="arrow-up-right"/>
            <Stat label="Pendiente" value={fmt(gananciasPendientes)} accent="#4F6EF7" icon="clock"/>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,marginBottom:14}}>
            {retirosPorSocio.map(s=>(
              <div key={s.id} style={{background:"#fff",border:"1px solid #F1F3F5",borderRadius:14,padding:18,borderTop:`3px solid ${s.color}`}}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14}}>
                  <div style={{display:"flex",alignItems:"center",gap:8}}>
                    <div style={{width:34,height:34,borderRadius:9,background:s.color+"18",color:s.color,fontWeight:700,fontSize:14,display:"flex",alignItems:"center",justifyContent:"center"}}>{s.nombre[0]}</div>
                    <span style={{fontWeight:700,fontSize:15}}>{s.nombre}</span>
                  </div>
                  <Badge label={`${s.porcentaje}%`} color={s.color} bg={s.color+"18"}/>
                </div>
                {[{l:"Le corresponde",v:fmt(s.asignado),c:"#0F172A"},{l:"Retirado",v:fmt(s.retirado),c:"#EF4444"},{l:"Pendiente",v:fmt(s.pendiente),c:"#10B981"}].map((row,i)=>(
                  <div key={i} style={{display:"flex",justifyContent:"space-between",padding:"6px 0",borderBottom:i<2?"1px solid #F7F8FA":"none"}}>
                    <span style={{fontSize:12,color:"#6B7280"}}>{row.l}</span>
                    <span style={{fontSize:13,fontWeight:700,color:row.c}}>{row.v}</span>
                  </div>
                ))}
                {can("ganancias:crear")&&<button onClick={()=>{setForm({socioId:s.id,fecha:today()});setModal("retiro");}} style={{marginTop:14,width:"100%",padding:"8px",borderRadius:9,border:`1.5px solid ${s.color}`,background:"transparent",color:s.color,fontSize:12,fontWeight:700,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",gap:5}}>
                  <Ic n="cash" s={13}/> Registrar retiro
                </button>}
              </div>
            ))}
          </div>
          <div style={{background:"#fff",border:"1px solid #F1F3F5",borderRadius:14,overflow:"hidden",marginBottom:14}}>
            <div style={{padding:"12px 18px",borderBottom:"1px solid #F7F8FA",display:"flex",justifyContent:"space-between"}}>
              <span style={{fontSize:13,fontWeight:700}}>Por cuenta destino</span>
            </div>
            <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(150px,1fr))"}}>
              {cuentas.map((c,i)=>(
                <div key={c.id} style={{padding:"14px 18px",borderRight:i<cuentas.length-1?"1px solid #F7F8FA":"none"}}>
                  <div style={{display:"flex",alignItems:"center",gap:6,marginBottom:5,color:"#6B7280"}}><Ic n={CUENTA_ICONS[c.tipo]||"wallet"} s={14}/><span style={{fontSize:12,fontWeight:600}}>{c.nombre}</span></div>
                  <div style={{fontSize:18,fontWeight:700}}>{fmt(saldoCuenta(c.id))}</div>
                </div>
              ))}
            </div>
          </div>
          <div style={{background:"#fff",border:"1px solid #F1F3F5",borderRadius:14,overflow:"hidden"}}>
            <div style={{padding:"12px 18px",borderBottom:"1px solid #F7F8FA"}}><span style={{fontSize:13,fontWeight:700}}>Historial de retiros</span></div>
            {movs.filter(m=>m.tipo==="retiro").length===0
              ?<div style={{padding:"32px",textAlign:"center",color:"#9CA3AF",fontSize:13}}>Sin retiros registrados</div>
              :[...movs].filter(m=>m.tipo==="retiro").reverse().map((m,i,arr)=>{
                const socio=socios.find(s=>s.id===m.socioId);
                const cuenta=cuentas.find(c=>c.id===m.cuentaId);
                return <div key={m.id} style={{display:"flex",alignItems:"center",gap:12,padding:"11px 18px",borderBottom:i<arr.length-1?"1px solid #F7F8FA":"none"}}>
                  <IcBox icon="cash" color="#8B5CF6" bg="#EDE9FE"/>
                  <div style={{flex:1}}>
                    <div style={{fontSize:13,fontWeight:600}}>{m.descripcion}</div>
                    <div style={{fontSize:11,color:"#9CA3AF",marginTop:1}}>{fmtD(m.fecha)} · {socio?.nombre} · {cuenta?.nombre||"—"}</div>
                  </div>
                  <span style={{fontSize:13,fontWeight:700,color:"#EF4444"}}>−{fmt(m.monto)}</span>
                </div>;
              })}
          </div>
        </>}

        {/* ── SOCIOS ── */}
        {tab==="socios"&&<>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16}}>
            <div style={{fontSize:13,color:"#9CA3AF",fontWeight:600}}>{socios.length} socios · {socios.reduce((a,s)=>a+s.porcentaje,0)}% asignado</div>
            {can("socios:crear")&&<Btn icon="plus" onClick={()=>{setForm({});setModal("socio");}}>Agregar socio</Btn>}
          </div>
          <div style={{display:"grid",gap:12}}>
            {retirosPorSocio.map(s=>(
              <div key={s.id} style={{background:"#fff",border:"1px solid #F1F3F5",borderRadius:14,padding:18,borderLeft:`4px solid ${s.color}`}}>
                <div style={{display:"flex",gap:14,alignItems:"center",marginBottom:16}}>
                  <div style={{width:46,height:46,borderRadius:12,background:s.color+"18",display:"flex",alignItems:"center",justifyContent:"center",fontSize:17,color:s.color,fontWeight:700}}>{s.nombre[0]}</div>
                  <div style={{flex:1}}>
                    <div style={{fontWeight:700,fontSize:16}}>{s.nombre}</div>
                    <div style={{fontSize:12,color:"#9CA3AF"}}>{s.porcentaje}% de participación</div>
                  </div>
                  {can("socios:eliminar")&&<button onClick={()=>setConfirm({type:"socio",id:s.id,nombre:s.nombre})} style={{width:34,height:34,borderRadius:9,background:"#FEE2E2",border:"none",display:"flex",alignItems:"center",justifyContent:"center",color:"#EF4444",cursor:"pointer"}}><Ic n="trash" s={15}/></button>}
                </div>
                <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:8}}>
                  {[{l:"Capital aportado",v:fmt(capitalTotal*s.porcentaje/100),c:"#0F172A"},{l:"Retirado",v:fmt(s.retirado),c:"#EF4444"},{l:"Pendiente",v:fmt(s.pendiente),c:"#10B981"}].map((item,i)=>(
                    <div key={i} style={{background:"#F7F8FA",borderRadius:10,padding:"10px 12px"}}>
                      <div style={{fontSize:11,color:"#9CA3AF",marginBottom:4}}>{item.l}</div>
                      <div style={{fontSize:14,fontWeight:700,color:item.c}}>{item.v}</div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
            {socios.length===0&&<div style={{padding:"32px",textAlign:"center",color:"#9CA3AF",fontSize:13,background:"#fff",borderRadius:14,border:"1px solid #F1F3F5"}}>Sin socios registrados</div>}
          </div>
        </>}

        {/* ── CUENTAS ── */}
        {tab==="cuentas"&&<>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16}}>
            <div style={{fontSize:13,color:"#9CA3AF",fontWeight:600}}>Cuentas de destino para retiros</div>
            <div style={{display:"flex",gap:8}}>
              {can("cuentas:crear")&&<Btn variant="secondary" icon="arrows-exchange" onClick={()=>{setForm({fecha:today()});setModal("traslado");}}>Trasladar saldo</Btn>}
              {can("cuentas:crear")&&<Btn icon="plus" onClick={()=>{setForm({tipo:"personal"});setModal("cuenta");}}>Nueva cuenta</Btn>}
            </div>
          </div>
          <div style={{display:"grid",gap:10}}>
            {cuentas.map(c=>{
              const s=saldoCuenta(c.id);
              const nm=movs.filter(m=>(m.tipo==="retiro"&&m.cuentaId===c.id)||(m.tipo==="traslado"&&(m.cuentaOrigenId===c.id||m.cuentaDestinoId===c.id))).length;
              return <div key={c.id} style={{background:"#fff",border:"1px solid #F1F3F5",borderRadius:14,padding:"16px 18px",display:"flex",alignItems:"center",gap:14}}>
                <div style={{width:44,height:44,borderRadius:12,background:"#F7F8FA",display:"flex",alignItems:"center",justifyContent:"center",color:"#4F6EF7",flexShrink:0}}><Ic n={CUENTA_ICONS[c.tipo]||"wallet"} s={22}/></div>
                <div style={{flex:1}}>
                  <div style={{fontWeight:700,fontSize:14}}>{c.nombre}</div>
                  <div style={{fontSize:12,color:"#9CA3AF",marginTop:2}}>{c.desc} · {nm} movimiento{nm!==1?"s":""}</div>
                </div>
                <div style={{textAlign:"right",marginRight:16}}>
                  <div style={{fontSize:20,fontWeight:700}}>{fmt(s)}</div>
                  <div style={{fontSize:11,color:"#9CA3AF"}}>saldo acumulado</div>
                </div>
                {can("cuentas:eliminar")&&<button onClick={()=>eliminarCuenta(c.id)} style={{width:34,height:34,borderRadius:9,background:"#FEE2E2",border:"none",display:"flex",alignItems:"center",justifyContent:"center",color:"#EF4444",cursor:"pointer",flexShrink:0}}><Ic n="trash" s={15}/></button>}
              </div>;
            })}
          </div>
          <div style={{marginTop:14,background:"#F7F8FA",borderRadius:12,padding:"14px 18px",display:"flex",justifyContent:"space-between",alignItems:"center",border:"1px solid #F1F3F5"}}>
            <div>
              <div style={{fontSize:11,fontWeight:700,color:"#9CA3AF",textTransform:"uppercase",letterSpacing:.8,marginBottom:4}}>Saldo en caja principal</div>
              <div style={{fontSize:22,fontWeight:700,color:saldoCaja>=0?"#10B981":"#EF4444"}}>{fmt(saldoCaja)}</div>
            </div>
            <div style={{color:"#C7D2DB"}}><Ic n="building-bank" s={32}/></div>
          </div>
        </>}

        {/* ── EQUIPO ── */}
        {tab==="equipo"&&<>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16}}>
            <div style={{fontSize:13,color:"#9CA3AF",fontWeight:600}}>{miembros.length} miembros en esta sociedad</div>
            {can("usuarios:invitar")&&<Btn icon="user-plus" onClick={()=>{setForm({rol:"estandar"});setModal("invitar");}}>Invitar usuario</Btn>}
          </div>
          <div style={{background:"#fff",border:"1px solid #F1F3F5",borderRadius:14,overflow:"hidden"}}>
            {miembros.map((m,i)=>{
              const rb=ROL_BADGE[m.rol]||ROL_BADGE.estandar;
              const esYo=m.id===user.id;
              return <div key={m.id} style={{display:"flex",alignItems:"center",gap:14,padding:"14px 18px",borderBottom:i<miembros.length-1?"1px solid #F7F8FA":"none"}}>
                <div style={{width:40,height:40,borderRadius:10,background:"#EEF1FE",display:"flex",alignItems:"center",justifyContent:"center",fontSize:13,fontWeight:700,color:"#4F6EF7",flexShrink:0}}>{m.avatar}</div>
                <div style={{flex:1}}>
                  <div style={{fontSize:14,fontWeight:700,display:"flex",alignItems:"center",gap:8}}>{m.nombre}{esYo&&<Badge label="Tú" color="#10B981" bg="#D1FAE5"/>}</div>
                  <div style={{fontSize:12,color:"#9CA3AF",marginTop:2}}>{m.email}</div>
                </div>
                <div style={{display:"flex",alignItems:"center",gap:10}}>
                  <Badge label={rb.label} color={rb.color} bg={rb.bg}/>
                  {can("usuarios:eliminar")&&!esYo&&<button onClick={()=>setConfirm({type:"miembro",usuarioId:m.id,nombre:m.nombre})} style={{width:32,height:32,borderRadius:8,background:"#FEE2E2",border:"none",display:"flex",alignItems:"center",justifyContent:"center",color:"#EF4444",cursor:"pointer"}}><Ic n="trash" s={14}/></button>}
                </div>
              </div>;
            })}
          </div>
          <div style={{marginTop:14,background:"#F0F4FF",borderRadius:12,padding:"14px 18px",border:"1px solid #C7D2FE"}}>
            <div style={{fontSize:13,fontWeight:700,color:"#4F6EF7",marginBottom:6,display:"flex",alignItems:"center",gap:6}}><Ic n="shield" s={14}/>Roles disponibles</div>
            <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(200px,1fr))",gap:8}}>
              {ROLES_DEF.map(r=>(
                <div key={r.slug} style={{background:"#fff",borderRadius:9,padding:"10px 12px"}}>
                  <div style={{fontSize:12,fontWeight:700,marginBottom:3}}>{r.nombre}</div>
                  <div style={{fontSize:11,color:"#9CA3AF"}}>{r.perms.length} permisos asignados</div>
                </div>
              ))}
            </div>
          </div>
        </>}

        {/* ── MODALES ── */}
        {modal==="retiro"&&<Modal title="Registrar retiro de ganancias" subtitle="Se descontará del saldo disponible en caja" onClose={closeModal}>
          <Field label="Socio"><select value={form.socioId||""} onChange={e=>upd("socioId",parseInt(e.target.value))}><option value="">Seleccionar socio...</option>{socios.map(s=>{const rps=retirosPorSocio.find(r=>r.id===s.id);return <option key={s.id} value={s.id}>{s.nombre} — {fmt(rps?.pendiente||0)} disponible</option>;})}</select></Field>
          <Field label="Cuenta destino"><select value={form.cuentaId||""} onChange={e=>upd("cuentaId",parseInt(e.target.value))}><option value="">Seleccionar...</option>{cuentas.map(c=><option key={c.id} value={c.id}>{c.nombre}</option>)}</select></Field>
          <Field label="Monto" hint={form.socioId?`Máx. ${fmt(retirosPorSocio.find(r=>r.id===form.socioId)?.pendiente||0)}`:""}><input type="number" placeholder="0" value={form.monto||""} onChange={e=>upd("monto",parseInt(e.target.value))}/></Field>
          <Field label="Descripción" hint="Opcional"><input value={form.descripcion||""} onChange={e=>upd("descripcion",e.target.value)} placeholder="Ej: Retiro semana 3"/></Field>
          <Field label="Fecha"><input type="date" value={form.fecha||today()} onChange={e=>upd("fecha",e.target.value)}/></Field>
          <BtnRow onCancel={closeModal} saveLabel="Registrar retiro" saveIcon="cash" disabled={!form.socioId||!form.cuentaId||!form.monto} onSave={()=>{const s=socios.find(x=>x.id===form.socioId);const c=cuentas.find(x=>x.id===form.cuentaId);addMov({tipo:"retiro",descripcion:form.descripcion||`Retiro — ${s?.nombre} → ${c?.nombre}`,monto:form.monto,socioId:form.socioId,cuentaId:form.cuentaId,fecha:form.fecha});closeModal();}}/>
        </Modal>}

        {modal==="traslado"&&<Modal title="Trasladar saldo entre cuentas" subtitle="El movimiento quedará registrado en el historial" onClose={closeModal}>
          <Field label="Cuenta origen"><select value={form.cuentaOrigenId||""} onChange={e=>upd("cuentaOrigenId",parseInt(e.target.value))}><option value="">Seleccionar origen...</option>{cuentas.map(c=><option key={c.id} value={c.id}>{c.nombre} — {fmt(saldoCuenta(c.id))}</option>)}</select></Field>
          <Field label="Cuenta destino"><select value={form.cuentaDestinoId||""} onChange={e=>upd("cuentaDestinoId",parseInt(e.target.value))}><option value="">Seleccionar destino...</option>{cuentas.filter(c=>c.id!==form.cuentaOrigenId).map(c=><option key={c.id} value={c.id}>{c.nombre}</option>)}</select></Field>
          <Field label="Monto" hint={form.cuentaOrigenId?`Disponible ${fmt(saldoCuenta(form.cuentaOrigenId))}`:""}><input type="number" placeholder="0" value={form.monto||""} onChange={e=>upd("monto",parseInt(e.target.value))}/></Field>
          <Field label="Descripción" hint="Opcional"><input value={form.descripcion||""} onChange={e=>upd("descripcion",e.target.value)} placeholder="Ej: Traslado a seguro"/></Field>
          <Field label="Fecha"><input type="date" value={form.fecha||today()} onChange={e=>upd("fecha",e.target.value)}/></Field>
          <BtnRow onCancel={closeModal} saveLabel="Confirmar traslado" saveIcon="arrows-exchange" disabled={!form.cuentaOrigenId||!form.cuentaDestinoId||!form.monto} onSave={()=>{const o=cuentas.find(c=>c.id===form.cuentaOrigenId);const d=cuentas.find(c=>c.id===form.cuentaDestinoId);addMov({tipo:"traslado",descripcion:form.descripcion||`Traslado — ${o?.nombre} → ${d?.nombre}`,monto:form.monto,cuentaOrigenId:form.cuentaOrigenId,cuentaDestinoId:form.cuentaDestinoId,fecha:form.fecha});closeModal();}}/>
        </Modal>}

        {modal==="movimiento"&&<Modal title="Nuevo movimiento" onClose={closeModal}>
          <Field label="Tipo"><select value={form.tipo||""} onChange={e=>upd("tipo",e.target.value)}><option value="">Seleccionar...</option><option value="capital">Inyección de capital</option><option value="compra">Compra</option><option value="venta">Venta</option><option value="gasto">Gasto operativo</option></select></Field>
          <Field label="Descripción"><input value={form.descripcion||""} onChange={e=>upd("descripcion",e.target.value)} placeholder="Descripción del movimiento"/></Field>
          {form.tipo==="compra"&&<><Field label="Nombre del producto"><input value={form.producto||""} onChange={e=>upd("producto",e.target.value)} placeholder="Ej: MacBook Air M5"/></Field>
          <div style={{marginBottom:16}}><label style={{display:"flex",alignItems:"center",gap:9,fontSize:13,cursor:"pointer",fontWeight:500}}><input type="checkbox" checked={form.esReinv||false} onChange={e=>upd("esReinv",e.target.checked)} style={{width:"auto",accentColor:"#4F6EF7"}}/>Reinversión de ganancias</label></div></>}
          {form.tipo==="venta"&&stockActual.length>0&&<Field label="Artículo del inventario"><select value={form.invId||""} onChange={e=>upd("invId",parseInt(e.target.value))}><option value="">Seleccionar...</option>{stockActual.map(i=><option key={i.id} value={i.id}>{i.nombre} — costo {fmt(i.costo)}</option>)}</select></Field>}
          <Field label="Monto (₡)"><input type="number" placeholder="0" value={form.monto||""} onChange={e=>upd("monto",parseInt(e.target.value))}/></Field>
          <Field label="Fecha"><input type="date" value={form.fecha||today()} onChange={e=>upd("fecha",e.target.value)}/></Field>
          <BtnRow onCancel={closeModal} disabled={!form.tipo||!form.monto} onSave={()=>{addMov(form);closeModal();}}/>
        </Modal>}

        {modal==="socio"&&<Modal title="Agregar socio" onClose={closeModal}>
          <Field label="Nombre completo"><input value={form.nombre||""} onChange={e=>upd("nombre",e.target.value)} placeholder="Nombre del socio"/></Field>
          <Field label="Porcentaje de participación" hint={`Disponible: ${100-socios.reduce((a,s)=>a+s.porcentaje,0)}%`}><input type="number" min="0" max="100" placeholder="0" value={form.porcentaje||""} onChange={e=>upd("porcentaje",parseInt(e.target.value))}/></Field>
          <BtnRow onCancel={closeModal} disabled={!form.nombre||!form.porcentaje} onSave={()=>{const id=Math.max(...socios.map(s=>s.id),0)+1;updData("socios",[...socios,{id,nombre:form.nombre,porcentaje:form.porcentaje,color:["#4F6EF7","#0EA5E9","#F59E0B","#EF4444","#10B981"][id%5]}]);closeModal();}}/>
        </Modal>}

        {modal==="cuenta"&&<Modal title="Nueva cuenta" subtitle="Cuenta de destino para retiros" onClose={closeModal}>
          <Field label="Nombre"><input value={form.nombre||""} onChange={e=>upd("nombre",e.target.value)} placeholder="Ej: Fondo de ahorro"/></Field>
          <Field label="Tipo"><select value={form.tipo||"personal"} onChange={e=>upd("tipo",e.target.value)}><option value="inversion">Capital de inversión</option><option value="seguro">Fondo de seguro / reserva</option><option value="personal">Retiro personal</option><option value="otro">Otro</option></select></Field>
          <Field label="Descripción" hint="Opcional"><input value={form.desc||""} onChange={e=>upd("desc",e.target.value)} placeholder="Ej: Para reinvertir en Q2"/></Field>
          <BtnRow onCancel={closeModal} disabled={!form.nombre} onSave={()=>{const id=Math.max(...cuentas.map(c=>c.id),0)+1;updData("cuentas",[...cuentas,{id,nombre:form.nombre,tipo:form.tipo||"personal",desc:form.desc||""}]);closeModal();}}/>
        </Modal>}

        {modal==="invitar"&&<Modal title="Invitar usuario a la sociedad" subtitle="El usuario debe estar registrado en el sistema" onClose={closeModal}>
          <Field label="Email del usuario"><input type="email" value={form.email||""} onChange={e=>upd("email",e.target.value)} placeholder="email@ejemplo.com"/></Field>
          <Field label="Rol">
            <select value={form.rol||"estandar"} onChange={e=>upd("rol",e.target.value)}>
              {ROLES_DEF.map(r=><option key={r.slug} value={r.slug}>{r.nombre} — {r.perms.length} permisos</option>)}
            </select>
          </Field>
          <BtnRow onCancel={closeModal} saveLabel="Invitar usuario" saveIcon="user-plus" disabled={!form.email||!form.rol} onSave={()=>{
            const u=db.usuarios.find(x=>x.email===form.email);
            if(!u){setForm(f=>({...f,_err:"Usuario no encontrado"}));return;}
            if(db.usuarios_sociedades.find(us=>us.usuarioId===u.id&&us.sociedadId===sociedad.id)){setForm(f=>({...f,_err:"El usuario ya pertenece a esta sociedad"}));return;}
            setDb(d=>({...d,usuarios_sociedades:[...d.usuarios_sociedades,{usuarioId:u.id,sociedadId:sociedad.id,rol:form.rol}]}));
            closeModal();
          }}/>
          {form._err&&<div style={{marginTop:8,background:"#FEE2E2",color:"#DC2626",fontSize:12,padding:"8px 12px",borderRadius:8,fontWeight:500}}>{form._err}</div>}
        </Modal>}

        {/* ── CONFIRMACIONES ── */}
        {confirm?.type==="socio"&&<Modal title="Eliminar socio" onClose={()=>setConfirm(null)}>
          <div style={{background:"#FEE2E2",borderRadius:10,padding:"12px 14px",marginBottom:20,display:"flex",gap:10}}>
            <span style={{color:"#DC2626",flexShrink:0}}><Ic n="alert-triangle" s={17}/></span>
            <p style={{fontSize:13,color:"#7F1D1D",lineHeight:1.6}}>¿Eliminar al socio <b>{confirm.nombre}</b>? Sus retiros históricos se conservarán pero ya no aparecerá en las distribuciones.</p>
          </div>
          <div style={{display:"flex",gap:10}}>
            <Btn variant="secondary" onClick={()=>setConfirm(null)} full>Cancelar</Btn>
            <Btn variant="danger" onClick={()=>{updData("socios",socios.filter(s=>s.id!==confirm.id));setConfirm(null);}} full>Sí, eliminar</Btn>
          </div>
        </Modal>}

        {confirm?.type==="cuenta"&&<Modal title="Eliminar cuenta" onClose={()=>setConfirm(null)}>
          <div style={{background:"#FEE2E2",borderRadius:10,padding:"12px 14px",marginBottom:20,display:"flex",gap:10}}>
            <span style={{color:"#DC2626",flexShrink:0}}><Ic n="alert-triangle" s={17}/></span>
            <p style={{fontSize:13,color:"#7F1D1D",lineHeight:1.6}}>¿Eliminar la cuenta <b>{confirm.nombre}</b>? Esta acción no se puede deshacer.</p>
          </div>
          <div style={{display:"flex",gap:10}}>
            <Btn variant="secondary" onClick={()=>setConfirm(null)} full>Cancelar</Btn>
            <Btn variant="danger" onClick={()=>{updData("cuentas",cuentas.filter(c=>c.id!==confirm.id));setConfirm(null);}} full>Sí, eliminar</Btn>
          </div>
        </Modal>}

        {confirm?.type==="cuenta_saldo"&&<Modal title="Cuenta con saldo" subtitle={`${confirm.nombre} tiene ${fmt(confirm.saldo)} acumulado`} onClose={()=>{setConfirm(null);setForm({})}}>
          <div style={{background:"#FEF3C7",borderRadius:10,padding:"12px 14px",marginBottom:18,display:"flex",gap:10}}>
            <span style={{color:"#D97706",flexShrink:0}}><Ic n="alert-triangle" s={16}/></span>
            <p style={{fontSize:13,color:"#92400E",lineHeight:1.5}}>Esta cuenta tiene saldo. Seleccioná a qué cuenta trasladar los fondos antes de eliminarla.</p>
          </div>
          <Field label="Trasladar saldo a"><select value={form.cuentaDestinoId||""} onChange={e=>upd("cuentaDestinoId",parseInt(e.target.value))}><option value="">Seleccionar cuenta destino...</option>{cuentas.filter(x=>x.id!==confirm.id).map(x=><option key={x.id} value={x.id}>{x.nombre}</option>)}</select></Field>
          <div style={{display:"flex",gap:10,marginTop:4}}>
            <Btn variant="secondary" onClick={()=>{setConfirm(null);setForm({});}} full>Cancelar</Btn>
            <Btn variant="danger" disabled={!form.cuentaDestinoId} onClick={()=>{const o=cuentas.find(x=>x.id===confirm.id);const d=cuentas.find(x=>x.id===form.cuentaDestinoId);addMov({tipo:"traslado",descripcion:`Traslado al eliminar — ${o?.nombre} → ${d?.nombre}`,monto:confirm.saldo,cuentaOrigenId:confirm.id,cuentaDestinoId:form.cuentaDestinoId,fecha:today()});updData("cuentas",cuentas.filter(x=>x.id!==confirm.id));setConfirm(null);setForm({});}} full>Trasladar y eliminar</Btn>
          </div>
        </Modal>}

        {confirm?.type==="miembro"&&<Modal title="Remover miembro" onClose={()=>setConfirm(null)}>
          <div style={{background:"#FEE2E2",borderRadius:10,padding:"12px 14px",marginBottom:20,display:"flex",gap:10}}>
            <span style={{color:"#DC2626",flexShrink:0}}><Ic n="alert-triangle" s={17}/></span>
            <p style={{fontSize:13,color:"#7F1D1D",lineHeight:1.6}}>¿Remover a <b>{confirm.nombre}</b> de esta sociedad? Ya no tendrá acceso a los datos.</p>
          </div>
          <div style={{display:"flex",gap:10}}>
            <Btn variant="secondary" onClick={()=>setConfirm(null)} full>Cancelar</Btn>
            <Btn variant="danger" onClick={()=>{setDb(d=>({...d,usuarios_sociedades:d.usuarios_sociedades.filter(us=>!(us.usuarioId===confirm.usuarioId&&us.sociedadId===sociedad.id))}));setConfirm(null);}} full>Sí, remover</Btn>
          </div>
        </Modal>}
      </div>
    </div>
  );
}

// ─── Root ─────────────────────────────────────────────────────
export default function Root() {
  const [db, setDb] = useState(initDB);
  const [user, setUser] = useState(null);
  const [sociedad, setSociedad] = useState(null);
  const [rol, setRol] = useState(null);

  const handleLogin = (u) => { setUser(u); setSociedad(null); };
  const handleSelectSociedad = (s) => {
    const us = db.usuarios_sociedades.find(x=>x.usuarioId===user.id&&x.sociedadId===s.id);
    setSociedad(s);
    setRol(us?.rol||"solo_lectura");
  };

  return (
    <>
      <style>{css}</style>
      {!user && <AuthScreen db={db} setDb={setDb} onLogin={handleLogin}/>}
      {user && !sociedad && <SociedadPicker db={db} setDb={setDb} user={user} onSelect={handleSelectSociedad}/>}
      {user && sociedad && <MainApp db={db} setDb={setDb} user={user} sociedad={sociedad} rol={rol} onChangeSociedad={()=>setSociedad(null)}/>}
    </>
  );
}