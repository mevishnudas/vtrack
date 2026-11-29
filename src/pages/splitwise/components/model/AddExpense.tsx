import { useState,useEffect } from "react";

import SimpleModel from "../../../../components/modal/SimpleModel";
import Select from 'react-select'
import {SimpleTextArea} from "../../../../components/formElements/SimpleInputs";
import { ImSpinner2 } from "react-icons/im";
import { FiChevronDown, FiCheck } from "react-icons/fi";

import { useForm } from "react-hook-form"
import { yupResolver } from "@hookform/resolvers/yup"
import * as yup from "yup"

import {fetchRequest} from "../../../../services/Fetch";

import { error_message } from "../../../../utils/ErrorMessages";
type AddExpenseProps = {
    openModel:boolean,
    setOpenModel:any,
    friends:any[],
    refreshExpenseList:any
};

const addExpenseSchema = yup
  .object({
    friends: yup.array().required(error_message.required),
    amount: yup.number().positive().typeError(error_message.required).required(error_message.required),
    remarks: yup.string().nullable(),
    split_method: yup.string().required(),
  })
.required();

const splitOptions = [
    {key:"equally", title:"Split equally", subtitle:"Paid by you, split equally", dot:"bg-sky-400", text:"text-sky-300", border:"border-sky-500/60", bg:"bg-sky-500/10"},
    {key:"ows_you", title:"Owes you", subtitle:"They owe you the full amount", dot:"bg-emerald-400", text:"text-emerald-300", border:"border-emerald-500/60", bg:"bg-emerald-500/10"},
    {key:"you_ows", title:"You owe", subtitle:"You owe them the full amount", dot:"bg-rose-400", text:"text-rose-300", border:"border-rose-500/60", bg:"bg-rose-500/10"},
];

const AddExpense = ({openModel,setOpenModel,friends,refreshExpenseList}:AddExpenseProps) =>{
   const [splitOptionShow,setSplitOptionShow] = useState(false);
   const [splitMethod,setSplitMethod] = useState("equally");
   const [submitting,setSubmitting] = useState(false);
   const [submittingError,setSubmitError] = useState(null);

   const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors },
  } = useForm({
        resolver: yupResolver(addExpenseSchema),
  })

   type SplitTypeProps = {
        splitMethod:string
   };
   const SplitType = ({splitMethod}:SplitTypeProps) =>{

        const opt = splitOptions.find(o => o.key === splitMethod) ?? splitOptions[0];

        return (
            <div className={`flex items-center gap-3 rounded-md border px-3 py-2 cursor-pointer transition-colors hover:bg-slate-700/60 ${opt.border} ${opt.bg}`}>
                <span className={`h-2.5 w-2.5 rounded-full ${opt.dot}`}></span>
                <div className="flex-1 min-w-0">
                    <p className={`font-semibold text-sm ${opt.text}`}>{opt.title}</p>
                    <p className="text-xs text-slate-400 truncate">{opt.subtitle}</p>
                </div>
                <FiChevronDown className="text-slate-400 shrink-0"/>
            </div>
        );
   }

   const selectSplitMethod = (method:string) =>{
        setSplitMethod(method);
        setSplitOptionShow(false);

        //Select Split Method
        setValue("split_method",method);
   }

   const onSubmit = async (data) =>{
        
        setSubmitError(null);
        setSubmitting(true);
        let response = await fetchRequest({
            path:"splitwise/expense/add",
            auth:true,
            method:"POST",
            body:{
                split_method:data.split_method,
                friends:data.friends,
                amount:data.amount,
                remarks:data.remarks
            }
        });

        setSubmitting(false);

        if(response.request){
            setOpenModel(false);
            refreshExpenseList();
        }else{
            setSubmitError("Please try again.");
        }
        
   }

   const onFriendChange = (selectedFriends) =>{
        const friends = selectedFriends.map(item => item.value);
        setValue("friends",friends);
   }

   useEffect(()=>{
        setSplitOptionShow(false);
        setValue("split_method",splitMethod);
        
        return()=>{
            reset();
            setSplitMethod("equally");
            setSubmitError(null);
        };

   },[openModel]);

   return(
        <SimpleModel isOpen={openModel} setModelStatus={setOpenModel}>

                    <div className="bg-orange-600 text-gray-50 px-2 py-1 text-shadow-sm text-shadow-gray-600 rounded-t-sm">Add an expense</div>
                    <div className="flex gap-2 justify-center items-start">

                        <div className="py-2 px-2 w-[92vw] max-w-100 bg-slate-800 rounded-b-sm">
                            <form onSubmit={handleSubmit(onSubmit)}>
                                <div>
                                    <label className="text-gray-300 text-sm">With you and</label>
                                    <Select 
                                        options={friends} 
                                        isMulti 
                                        // name="friends"  
                                        className="text-black bg-amber-900" 
                                        classNamePrefix="select"    

                                        autoFocus={true}

                                        onChange={onFriendChange}
                                    />
                                    <p className="text-red-400 text-sm">{errors.friends?.message}</p>
                                </div>

                                <div className="pt-2">
                                    <label className="text-sm text-gray-300">Amount</label>
                                    <input 
                                        type="number" 
                                        step="any"
                                        className="w-full bg-slate-700 outline-none px-2 py-1 font-bold text-white rounded-sm border-t-0 border-l-0 border-r-0 [appearance:textfield]
                                        [&::-webkit-outer-spin-button]:appearance-none
                                        [&::-webkit-inner-spin-button]:appearance-none"
                                        {...register("amount")}
                                        
                                        placeholder="Amount"
                                        />
                                    <p className="text-red-400 text-sm">{errors.amount?.message}</p>
                                </div>

                                <div className="pt-2">
                                    <label className="text-sm text-gray-300">Remarks</label>
                                    <SimpleTextArea customClassName="w-full bg-slate-700 text-white" {...register("remarks")} placeholder="Type your message..."/>
                                </div>
                                
                                <div className="pt-5" 
                                        onClick={()=>!submitting&&(setSplitOptionShow(true))} 
                                    >
                                    <SplitType 
                                        splitMethod={splitMethod}
                                    />
                                </div>

                                <div className="pt-5 flex justify-end items-center gap-2">
                                    <p className="text-red-400 text-sm sm:text-base">{submittingError}</p>
                                    <button className="text-black bg-gray-300 px-2 py-1 rounded-sm w-20 cursor-pointer" onClick={()=>setOpenModel(false)} disabled={submitting}>Cancel</button>
                                    <button className="text-white bg-orange-600 disabled:bg-orange-800 px-2 py-1 rounded-sm w-20 flex gap-2 items-center justify-center cursor-pointer" type="submit" disabled={submitting}>
                                        {submitting?(<ImSpinner2  size={20} className="animate-spin"/>):(<>Save</>)}
                                    </button>
                                </div>
                                
                            </form>

                            <div className="relative">
                                <div className={`bg-slate-950 border border-slate-600 shadow-xl shadow-black/60 px-3 py-3 rounded-md transition-all duration-400 ease-in-out absolute bottom-58 w-full sm:-z-1 max-sm:z-10 max-sm:left-0 max-sm:border ${splitOptionShow?("sm:left-100 opacity-100"):("opacity-0 sm:left-50 max-sm:pointer-events-none")}`}>
                                    <div>
                                        <p className="text-xs uppercase tracking-wide text-slate-300 pb-2">Split type</p>
                                        <div className="flex flex-col gap-2">
                                            {splitOptions.map(opt=>(
                                                <div
                                                    key={opt.key}
                                                    onClick={()=>selectSplitMethod(opt.key)}
                                                    className={`flex items-center gap-3 rounded-md border px-3 py-2 cursor-pointer transition-colors hover:bg-slate-800 ${splitMethod===opt.key?`${opt.border} ${opt.bg}`:"border-slate-700 bg-slate-900"}`}
                                                >
                                                    <span className={`h-2.5 w-2.5 rounded-full ${opt.dot}`}></span>
                                                    <div className="flex-1 min-w-0">
                                                        <p className={`font-semibold text-sm ${opt.text}`}>{opt.title}</p>
                                                        <p className="text-xs text-slate-300">{opt.subtitle}</p>
                                                    </div>
                                                    {splitMethod===opt.key&&(<FiCheck className={`shrink-0 ${opt.text}`}/>)}
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>

                        </div>

                        
                    </div>
        </SimpleModel> 
   ); 
};

export default AddExpense;