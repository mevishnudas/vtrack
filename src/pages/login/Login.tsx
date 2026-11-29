import React from "react";
import { Link } from "react-router-dom";
import Form from "./components/Form";
import PageTitle from "../../utils/PageTitle";
// import loginImage from "../../assets/images/login-bg.webp";

const Login = () =>{

    return(
        <>
        <PageTitle pageName="Login"/>
        <div className="relative min-h-screen bg-[image:url('/assets/images/login-bg.webp')] bg-cover bg-center">

            {/* Overlay */}
            <div className="absolute inset-0 bg-linear-to-br from-black/80 via-black/60 to-amber-950/70"></div>

            <div className="relative grid grid-cols-1 lg:grid-cols-5 min-h-screen">

                {/* Brand side */}
                <div className="hidden lg:flex lg:col-span-3 flex-col justify-between p-12 text-white">
                    <div className="flex items-center gap-3">
                        <img src={`${import.meta.env.VITE_BASE}/assets/images/vtrack.png`} alt="Vtrack" className="h-14 w-14 object-contain" />
                        <span className="text-3xl font-bold tracking-widest uppercase">Vtrack</span>
                    </div>

                    <div className="max-w-lg">
                        <h2 className="text-5xl font-bold leading-tight">
                            Track every expense,<br />
                            <span className="text-amber-500">stay in control.</span>
                        </h2>
                        <p className="mt-4 text-lg text-slate-300">
                            Your expenses, repayments and notes — all in one place.
                        </p>
                    </div>

                    <p className="text-sm text-slate-400">© {new Date().getFullYear()} Vtrack</p>
                </div>

                {/* Form side */}
                <div className="lg:col-span-2 flex items-center justify-center px-4 py-10 sm:px-8 max-sm:p-0">
                    <div className="w-full max-w-md rounded-2xl border border-white/10 bg-slate-900/60 p-8 shadow-2xl backdrop-blur-xl max-sm:max-w-none max-sm:min-h-screen max-sm:flex max-sm:flex-col max-sm:justify-center max-sm:rounded-none max-sm:border-0 max-sm:px-6 max-sm:shadow-none">

                        <div className="mb-8 text-center">
                            <img src={`${import.meta.env.VITE_BASE}/assets/images/vtrack.png`} alt="Vtrack" className="mx-auto mb-4 h-20 w-20 object-contain" />
                            <h1 className="text-3xl font-bold text-white">Welcome back</h1>
                            <p className="mt-1 text-sm text-slate-400">Sign in to your Vtrack account</p>
                        </div>

                        <Form/>

                        <p className="mt-6 text-center text-sm text-slate-400 hover:text-amber-500 cursor-pointer transition-colors">Forgot password?</p>

                        {/* <Link to="/">Dash</Link> */}
                    </div>
                </div>

            </div>

        </div>
        </>
    );
};

export default Login;
