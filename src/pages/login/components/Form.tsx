import { useForm } from "react-hook-form";
import {error_message} from "../../../utils/ErrorMessages";
import { useState,useEffect } from "react";
import {saveUserData,getUserData} from "../../../store/Store";
import {openRequest} from "../../../services/Fetch";
import { useNavigate } from "react-router-dom";
import { ImSpinner } from "react-icons/im";
import { HiOutlineMail, HiOutlineLockClosed } from "react-icons/hi";

const Form = () =>{
    const navigate = useNavigate();
    const [logging,setLogging] = useState(false);
    const [loginError,setLoginError] = useState(false);

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm();

    const onSubmit = (data:any) => {
        setLogging(true);
        tryLogin(data);
    };

    const tryLogin = async (data:any) =>{

        let params = {
            path:"login",
            method:"POST",
            body:{
                    username:data.username,
                    password:data.password
            },
        }
        let response = await openRequest(params);

        if(response.request){
            let resData = (response.data as any)?.data;

            let userData = {
                name:resData.name,
                token:resData.token
            }

            await saveUserData(userData);

            let res = await getUserData();
            // console.log(res);
            setLoginError(false);

            //Redirect Dash
            navigate("/",{ replace: true });

        }else{
            // console.log("Failed",response.data);
            setLoginError(true);
            setLogging(false);
        }

    }

    useEffect(()=>{

        console.log("Login screen",import.meta.env.VITE_BASE_URL);

        //return
        return()=>{
        };

    },[]);
    return(
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                <div>
                    <label className="mb-1.5 block text-sm font-medium text-slate-300">Email</label>
                    <div className="relative">
                        <HiOutlineMail className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={18}/>
                        <input
                            type="text"
                            // required
                            className={`w-full rounded-lg border ${errors.username?"border-red-500/70":"border-slate-700"} bg-slate-950/70 py-2.5 pl-10 pr-3 text-base text-white placeholder-slate-500 outline-none transition focus:border-amber-500 focus:ring-2 focus:ring-amber-500/30`}
                            placeholder="Email"
                            autoComplete="off"

                            autoFocus={true}

                            {...register("username", {
                                required: error_message.required,
                                minLength: { value: 3, message: error_message.min_length},
                            })}

                        />
                    </div>

                    {errors.username && (
                        <p className="mt-1 text-sm text-red-400">{errors.username.message as string}</p>
                    )}

                </div>

                <div>
                    <label className="mb-1.5 block text-sm font-medium text-slate-300">Password</label>
                    <div className="relative">
                        <HiOutlineLockClosed className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={18}/>
                        <input
                            type="password"
                            // required
                            className={`w-full rounded-lg border ${errors.password?"border-red-500/70":"border-slate-700"} bg-slate-950/70 py-2.5 pl-10 pr-3 text-base text-white placeholder-slate-500 outline-none transition focus:border-amber-500 focus:ring-2 focus:ring-amber-500/30`}
                            placeholder="Password"
                            autoComplete="off"

                            {...register("password", {
                                required: error_message.required,
                                minLength: { value: 3, message: error_message.min_length },
                            })}
                        />
                    </div>

                    {errors.password && (
                        <p className="mt-1 text-sm text-red-400">{errors.password.message as string}</p>
                    )}
                </div>

                <div className="pt-1">
                    {loginError&&<><p className="mb-3 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300">Failed please try again.</p></>}
                    <button type="submit"
                        className={` ${logging?"bg-amber-800 cursor-not-allowed":"bg-amber-500 hover:bg-amber-500"} w-full h-11 rounded-lg font-semibold text-white shadow-lg shadow-amber-500/20 transition flex justify-center items-center gap-1.5`}
                        disabled={logging}
                    >
                        {logging?(<><ImSpinner className="animate-spin" size={20}/> <span>Authorizing...</span></>):<span>Login</span>}
                    </button>
                </div>
            </form>
    );
};

export default Form;
