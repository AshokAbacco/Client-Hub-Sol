import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Eye, EyeOff, Mail, Lock, User, ArrowRight, CheckCircle2, Gift,
} from "lucide-react";
import { registerUser, loginUser } from "../../api.js";

/* ── constants ── */
const NAVY   = "#0f1f5c";
const ACCENT = "#1d4ed8";

const iconStyle = {
  position: "absolute", left: 14, top: "50%",
  transform: "translateY(-50%)", color: "#93c5fd", pointerEvents: "none",
};

const eyeBtnStyle = {
  position: "absolute", right: 14, top: "50%", transform: "translateY(-50%)",
  background: "none", border: "none", cursor: "pointer", color: "#94a3b8",
  display: "flex", padding: 0,
};

/* ── CTA panel ── */
function CTAPanel({ isLogin, onGoRegister, onGoLogin }) {
  return (
    <div style={{
      width: 360, flexShrink: 0,
      background: `linear-gradient(145deg,${NAVY} 0%,${ACCENT} 100%)`,
      padding: "52px 36px",
      display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
      position: "relative", overflow: "hidden", textAlign: "center",
    }}>
      <div style={{ position:"absolute",width:220,height:220,top:-75,right:-75,borderRadius:"50%",border:"1.5px solid rgba(255,255,255,0.15)",background:"radial-gradient(circle at 40% 40%,rgba(255,255,255,0.12) 0%,transparent 70%)" }} />
      <div style={{ position:"absolute",width:180,height:180,bottom:-65,left:-65,borderRadius:"50%",border:"1.5px solid rgba(255,255,255,0.12)",background:"radial-gradient(circle at 60% 60%,rgba(255,255,255,0.10) 0%,transparent 70%)" }} />
      <div style={{ position:"absolute",width:100,height:100,top:"42%",left:"50%",transform:"translate(-50%,-50%)",borderRadius:"50%",border:"1.5px solid rgba(255,255,255,0.09)" }} />
      <div style={{ position:"absolute",width:70,height:70,top:20,left:20,borderRadius:"50%",border:"1.5px solid rgba(255,255,255,0.08)" }} />
      <div style={{ position:"relative", zIndex:1 }}>
        <h2 style={{ color:"#fff",fontWeight:800,fontSize:26,letterSpacing:"-0.02em",lineHeight:1.2,marginBottom:8 }}>
          {isLogin ? "Hello Friend!" : "Welcome Back!"}
        </h2>
        <div style={{ width:32,height:3,background:"rgba(255,255,255,0.5)",borderRadius:2,margin:"0 auto 16px" }} />
        {/* Referral reward teaser shown on the register CTA panel */}
        {isLogin && (
          <div style={{ background:"rgba(251,191,36,0.18)", border:"1px solid rgba(251,191,36,0.4)", borderRadius:12, padding:"10px 14px", marginBottom:20 }}>
            <p style={{ color:"#fde68a", fontSize:12, fontWeight:700, margin:0 }}>🪙 Referral Bonus</p>
            <p style={{ color:"rgba(255,255,255,0.80)", fontSize:11, margin:"4px 0 0" }}>
              Have a referral code? Enter it during sign-up and both you and your friend earn <strong style={{ color:"#fde68a" }}>200 coins ($50)</strong>!
            </p>
          </div>
        )}
        <p style={{ color:"rgba(255,255,255,0.75)",fontSize:13,lineHeight:1.6,marginBottom:32,whiteSpace:"pre-line" }}>
          {isLogin
            ? "Fill up personal information\nand start journey with us."
            : "Already have an account?\nSign in to continue your journey."}
        </p>
        <button className="outline-btn" onClick={isLogin ? onGoRegister : onGoLogin}>
          {isLogin ? "Sign Up" : "Sign In"}
        </button>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════
   MAIN COMPONENT
══════════════════════════════════════════════════════ */
export default function AuthApp() {
  const navigate = useNavigate();

  const [mode, setMode]                       = useState("login");
  const [showPass, setShowPass]               = useState(false);
  const [showPass2, setShowPass2]             = useState(false);
  const [remember, setRemember]               = useState(false);
  const [loading, setLoading]                 = useState(false);
  const [error, setError]                     = useState("");
  const [success, setSuccess]                 = useState("");
  const [firstName, setFirstName]             = useState("");
  const [lastName, setLastName]               = useState("");
  const [email, setEmail]                     = useState("");
  const [password, setPassword]               = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [referralCode, setReferralCode]       = useState("");

  const isLogin = mode === "login";

  const goLogin    = () => { setMode("login");    setShowPass(false); setShowPass2(false); setError(""); setSuccess(""); };
  const goRegister = () => { setMode("register"); setShowPass(false); setShowPass2(false); setError(""); setSuccess(""); };

  const handleSubmit = async () => {
    setError("");
    setSuccess("");

    if (!email || !password) {
      setError("Please fill in all required fields.");
      return;
    }

    if (!isLogin) {
      if (!firstName || !lastName) {
        setError("Please enter your first and last name.");
        return;
      }
      if (password !== confirmPassword) {
        setError("Passwords do not match.");
        return;
      }
    }

    setLoading(true);

    try {
      if (isLogin) {
        const response = await loginUser({ email, password });
        const { token, user } = response.data;
        localStorage.setItem("token", token);
        localStorage.setItem("user", JSON.stringify(user));
        navigate("/dashboard");
      } else {
        // Pass referralCode (optional) to backend
        await registerUser({
          firstName, lastName, email, password,
          ...(referralCode.trim() ? { referralCode: referralCode.trim().toUpperCase() } : {})
        });

        // Show success with referral reward hint if code was provided
        const msg = referralCode.trim()
          ? "Account created! 🪙 200 coins have been added for using a referral code. Please sign in."
          : "Registration successful. Please sign in.";
        setSuccess(msg);
        setMode("login");
        setPassword("");
        setConfirmPassword("");
        setReferralCode("");
      }
    } catch (err) {
      setError(
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: "100vh",
      display: "flex", alignItems: "center", justifyContent: "center",
      background: "#e8edf8",
      fontFamily: "'Outfit','Segoe UI',sans-serif",
      position: "relative", overflow: "hidden",
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800;900&display=swap');
        * { box-sizing: border-box; }
        .sc { position:absolute; border-radius:50%; pointer-events:none; border:2px solid rgba(29,78,216,0.20); background:transparent; }
        .sc1 { width:150px; height:150px; top:-45px;   left:-45px;   background:radial-gradient(circle,rgba(22,76,224,0.06) 0%,transparent 70%); }
        .sc2 { width:115px; height:115px; top:-30px;   left:calc(50% - 120px); }
        .sc3 { width:155px; height:155px; top:-45px;   right:-45px;  background:radial-gradient(circle,rgba(29,78,216,0.05) 0%,transparent 70%); }
        .sc4 { width:200px; height:200px; top:calc(50% - 140px); left:-90px; background:radial-gradient(circle,rgba(29,78,216,0.06) 0%,transparent 70%); }
        .sc5 { width:140px; height:140px; top:calc(50% - 60px);  right:-55px; }
        .sc6 { width:165px; height:165px; bottom:-55px; left:6%;    background:radial-gradient(circle,rgba(29,78,216,0.06) 0%,transparent 70%); }
        .sc7 { width:190px; height:190px; bottom:-65px; right:3%;   background:radial-gradient(circle,rgba(29,78,216,0.05) 0%,transparent 70%); }
        .sc8 { width:65px;  height:65px;  top:14%;    left:20%;  opacity:.55; }
        .sc9 { width:55px;  height:55px;  bottom:18%; right:20%; opacity:.45; }
        .auth-wrapper {
          position:relative; z-index:10; display:flex;
          width:1160px; min-height:600px; border-radius:28px; overflow:hidden;
          box-shadow:0 24px 80px rgba(15,31,92,0.16),0 4px 24px rgba(0,0,0,0.07);
          margin:24px;
          animation:cardIn .5s cubic-bezier(.22,1,.36,1) both;
        }
        @keyframes cardIn {
          from { opacity:0; transform:translateY(28px) scale(.97); }
          to   { opacity:1; transform:translateY(0) scale(1); }
        }
        .auth-input {
          width:100%; border:1.5px solid #dbeafe; border-radius:12px;
          padding:13px 44px; color:${NAVY}; font-size:14px; font-family:inherit;
          outline:none; background:#f8faff;
          transition:border-color .2s, box-shadow .2s, background .2s;
        }
        .auth-input::placeholder { color:#94a3b8; }
        .auth-input:focus {
          border-color:${ACCENT}; background:#fff;
          box-shadow:0 0 0 3.5px rgba(29,78,216,0.12);
        }
        .referral-input {
          width:100%; border:1.5px solid #fde68a; border-radius:12px;
          padding:13px 44px; color:#92400e; font-size:14px; font-family:inherit;
          font-weight:700; letter-spacing:.06em; text-transform:uppercase;
          outline:none; background:#fffbeb;
          transition:border-color .2s, box-shadow .2s, background .2s;
        }
        .referral-input::placeholder { color:#d97706; font-weight:500; letter-spacing:normal; text-transform:none; }
        .referral-input:focus {
          border-color:#f59e0b; background:#fff;
          box-shadow:0 0 0 3.5px rgba(245,158,11,0.15);
        }
        .primary-btn {
          width:100%; padding:14px; border-radius:12px; border:none; cursor:pointer;
          font-size:15px; font-weight:700; font-family:inherit; letter-spacing:.04em;
          color:#fff; background:linear-gradient(90deg,${NAVY} 0%,${ACCENT} 100%);
          box-shadow:0 4px 20px rgba(29,78,216,0.35);
          transition:transform .15s, box-shadow .15s;
          display:flex; align-items:center; justify-content:center; gap:8px;
        }
        .primary-btn:hover:not(:disabled) { transform:translateY(-2px); box-shadow:0 8px 28px rgba(29,78,216,0.50); }
        .primary-btn:active:not(:disabled) { transform:translateY(0); }
        .outline-btn {
          padding:12px 32px; border-radius:99px; border:2px solid rgba(255,255,255,0.7);
          background:transparent; cursor:pointer; color:#fff; font-weight:700;
          font-size:14px; font-family:inherit; letter-spacing:.04em;
          transition:all .2s; position:relative; z-index:1;
        }
        .outline-btn:hover { background:rgba(255,255,255,0.15); border-color:#fff; }
      `}</style>

      {["sc1","sc2","sc3","sc4","sc5","sc6","sc7","sc8","sc9"].map(c => (
        <div key={c} className={`sc ${c}`} />
      ))}

      <div className="auth-wrapper">

        {/* CTA — left side on login */}
        {isLogin && (
          <CTAPanel isLogin={isLogin} onGoRegister={goRegister} onGoLogin={goLogin} />
        )}

        {/* ── Form panel ── */}
        <div style={{ flex:1, background:"#ffffff", padding:"44px 48px", display:"flex", flexDirection:"column", justifyContent:"center", overflowY:"auto" }}>
          <div style={{ fontSize:16, fontWeight:700, color:NAVY, letterSpacing:".04em", marginBottom:22 }}>
            International Business Solutions
          </div>

          <h1 style={{ color:NAVY, fontWeight:800, fontSize:26, letterSpacing:"-0.02em", marginBottom:6 }}>
            {isLogin ? "Sign in to Account" : "Create an Account"}
          </h1>
          <div style={{ width:40, height:3, borderRadius:2, background:`linear-gradient(90deg,${NAVY},${ACCENT})`, marginBottom:18 }} />

          <div style={{ display:"flex", flexDirection:"column", gap:10, marginTop:6 }}>

            {/* First + Last name */}
            {!isLogin && (
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10 }}>
                <div style={{ position:"relative" }}>
                  <User size={14} style={iconStyle} />
                  <input
                    className="auth-input"
                    placeholder="First Name"
                    value={firstName}
                    onChange={e => setFirstName(e.target.value)}
                    style={{ paddingLeft:38 }}
                  />
                </div>
                <div style={{ position:"relative" }}>
                  <User size={14} style={iconStyle} />
                  <input
                    className="auth-input"
                    placeholder="Last Name"
                    value={lastName}
                    onChange={e => setLastName(e.target.value)}
                    style={{ paddingLeft:38 }}
                  />
                </div>
              </div>
            )}

            {/* Email */}
            <div style={{ position:"relative" }}>
              <Mail size={14} style={iconStyle} />
              <input
                className="auth-input"
                type="email"
                placeholder={isLogin ? "Email" : "Email Address"}
                value={email}
                onChange={e => setEmail(e.target.value)}
                style={{ paddingLeft:38 }}
              />
            </div>

            {/* Password */}
            <div style={{ position:"relative" }}>
              <Lock size={14} style={iconStyle} />
              <input
                className="auth-input"
                type={showPass ? "text" : "password"}
                placeholder="Password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                style={{ paddingLeft:38 }}
              />
              <button onClick={() => setShowPass(p => !p)} style={eyeBtnStyle}>
                {showPass ? <EyeOff size={14}/> : <Eye size={14}/>}
              </button>
            </div>

            {/* Confirm Password */}
            {!isLogin && (
              <div style={{ position:"relative" }}>
                <Lock size={14} style={iconStyle} />
                <input
                  className="auth-input"
                  type={showPass2 ? "text" : "password"}
                  placeholder="Confirm Password"
                  value={confirmPassword}
                  onChange={e => setConfirmPassword(e.target.value)}
                  style={{ paddingLeft:38 }}
                />
                <button onClick={() => setShowPass2(p => !p)} style={eyeBtnStyle}>
                  {showPass2 ? <EyeOff size={14}/> : <Eye size={14}/>}
                </button>
              </div>
            )}

            {/* ── Referral Code (register only) ── */}
            {!isLogin && (
              <div>
                <div style={{ position:"relative" }}>
                  <Gift size={14} style={{ ...iconStyle, color:"#d97706" }} />
                  <input
                    className="referral-input"
                    placeholder="Referral Code (optional) e.g. IBS-AB-301"
                    value={referralCode}
                    onChange={e => setReferralCode(e.target.value)}
                    style={{ paddingLeft:38 }}
                    maxLength={20}
                  />
                </div>
                <p style={{ fontSize:11, color:"#92400e", fontWeight:600, marginTop:4, paddingLeft:4 }}>
                  🪙 Enter a referral code to earn 200 coins ($50 value) on sign-up!
                </p>
              </div>
            )}

            {/* Remember / Forgot */}
            {isLogin && (
              <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between" }}>
                <label style={{ display:"flex", alignItems:"center", gap:8, cursor:"pointer" }}>
                  <div
                    onClick={() => setRemember(r => !r)}
                    style={{
                      width:15, height:15, borderRadius:4,
                      border:`1.5px solid ${remember ? ACCENT : "#bfdbfe"}`,
                      background: remember ? ACCENT : "#f8faff",
                      display:"flex", alignItems:"center", justifyContent:"center",
                      transition:"all .2s", cursor:"pointer", flexShrink:0,
                    }}
                  >
                    {remember && <CheckCircle2 size={10} color="#fff"/>}
                  </div>
                  <span style={{ color:"#64748b", fontSize:12 }}>Remember me</span>
                </label>
                <button style={{ background:"none", border:"none", cursor:"pointer", color:ACCENT, fontSize:12, fontWeight:600, fontFamily:"inherit" }}>
                  Forgot Password?
                </button>
              </div>
            )}

            {/* Error */}
            {error && (
              <div style={{ background:"#fef2f2", border:"1.5px solid #fecaca", borderRadius:10, padding:"10px 14px", color:"#dc2626", fontSize:13, fontWeight:500 }}>
                {error}
              </div>
            )}

            {/* Success */}
            {success && (
              <div style={{ background:"#f0fdf4", border:"1.5px solid #86efac", borderRadius:10, padding:"10px 14px", color:"#16a34a", fontSize:13, fontWeight:600 }}>
                ✅ {success}
              </div>
            )}

            {/* Submit */}
            <button
              className="primary-btn"
              onClick={handleSubmit}
              disabled={loading}
              style={{ marginTop:4, opacity:loading ? 0.75 : 1, cursor:loading ? "not-allowed" : "pointer" }}
            >
              {loading
                ? (isLogin ? "Signing In..." : "Creating Account...")
                : (isLogin ? "Sign In" : "Create Account")}
              {!loading && <ArrowRight size={15}/>}
            </button>
          </div>
        </div>

        {/* CTA — right side on register */}
        {!isLogin && (
          <CTAPanel isLogin={isLogin} onGoRegister={goRegister} onGoLogin={goLogin} />
        )}

      </div>
    </div>
  );
}