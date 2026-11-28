import { LuRefreshCw } from "react-icons/lu";
import { FaDatabase,FaChartPie } from "react-icons/fa";
import { FaRegUser } from "react-icons/fa";
import { useEffect, useState } from "react";
import { fetchRequest } from "../../../../services/Fetch";
import Skeleton from 'react-loading-skeleton';
import { IoIosClose,IoIosFunnel } from "react-icons/io";
import ReactMarkdown from "react-markdown";
import { formatDate02 } from "../../../../utils/DateFormat";
import { addDays, format } from "date-fns";
import { CgSpinnerTwoAlt } from "react-icons/cg";

import { useForm } from "react-hook-form"
import { yupResolver } from "@hookform/resolvers/yup"
import * as yup from "yup"

const dateFilterSchema = yup
  .object({
    start_date: yup.date().required(),
    end_date: yup.date().required(),
  })
  .required()

type UserSummaryProps = {
    userInfo:any[],
    clearSelection:Function
}
const UserSummary = ({userInfo,clearSelection}:UserSummaryProps) =>{
    const [userSummaryInfo,setUserSummaryInfo] = useState();
    const [loading,setLoading] = useState(true);
    const [loadingUpcoming,setLoadingUpcoming] = useState(true);

    const [upcomingPayments,setUpcomingPayments] = useState({
        "repayments":[],
        "emi_generated":[],
        "emi_not_generated":[]
    });

    const today = new Date();
    const {
        register,
        handleSubmit,
        setValue,
        getValues,
        formState: { errors },
    } = useForm({
         defaultValues: {
            start_date: format(today, "yyyy-MM-dd"),
            end_date: format(addDays(today, 10), "yyyy-MM-dd"),
        },
        resolver: yupResolver(dateFilterSchema),
    })
 

    type SummaryCardsProps = {
        title:String,
        icon:any,
        customClass:String,
        total:Number,
        total_amount:Number,
        owe_status:String,
        loading:Boolean
    }

    const owsStatusLabel = (owe_status:String) =>{

        switch (owe_status) {
            case "OWS_YOU":
                return (<><label className="text-green-400">Ows You</label></>);
                break;
            case "YOU_OWS":
                return (<><label className="text-red-400">You Ows</label></>);
                break;

            default:
                return (<><label className="text-white">Settled Up</label></>);
                break;
        }

    }   

    // type SKProps = {
    //     base_color:String
    // }
    // const SK = ({base_color}:SKProps) =>{
    //     return(
    //         <div className="px-2 pt-1">
    //             <Skeleton 
    //                 height={80} 
    //                 baseColor={base_color} 
    //                 highlightColor="#ffffff" 
    //                 count={1}
    //                 borderRadius={5}
    //             />
    //         </div>
    //     );
    // }  

    const SK = () =>{
        return(
            <div className="px-2 pt-1">
                <Skeleton 
                    height={50} 
                    baseColor="#243981"
                    highlightColor="#ffffff" 
                    count={1}
                    borderRadius={5}
                />
            </div>
        );
    } 

    const SummaryCards = ({title,icon,total,total_amount,owe_status,loading,customClass}:SummaryCardsProps) =>{
        // if(loading){
        //     //#804517 -- Brown
        //     //#243981 -- Blue
        //     //#005e2b -- Green
        //     let base_color = "#804517";
        //     switch (title) {
        //         case "Repayment":
        //             base_color = "#804517";
        //             break;
            
        //         case "EMI":
        //             base_color = "#243981";
        //         break;
                
        //         case "Splitwise":
        //             base_color = "#005e2b";
        //         break;
        //     }
        //     return(
        //         <SK base_color={base_color}/>
        //     )
        // }else{
            return(
                <>
                <div className={`border-2 rounded-xl p-2 ${customClass}`}>
                    <div className="flex">
                        <div className="flex w-20 justify-center items-center">
                            {icon}
                        </div>
                        <div className="w-80">
                            <h2 className="text-sm text-gray-300">{title}</h2>
                            {title=="Splitwise"?(<>
                                {loading?(<span className="animate-pulse">_ _ _ _ _ _ _ _ _ _</span>):(
                                    <h3>{owsStatusLabel(owe_status)} : ₹{Number(total).toLocaleString("en-IN")}</h3>
                                )}
                                <h3>&nbsp;</h3>
                            </>):(<>
                                <h3 className="font-bold text-lg">Total : {loading?(<span className="animate-pulse">_ _ _</span>):(total)}</h3>
                                <h3 className="text-sm text-gray-300">Total Amount : ₹{loading?(<span className="animate-pulse">_ _ _</span>):(Number(total_amount).toLocaleString("en-IN"))}</h3>
                            </>)}
                        </div>
                    </div>
                </div>
                </>
            );
        //}
    }
    
    const loadUserSummary = async (id:Number) =>{
        setLoading(true);
        let response = await fetchRequest({
            "auth":true,
            "method":"POST",
            "path":"repayment/user/summary",
            "body":{
                "id":id
            }
        });
        
        if (response?.request){
            let data = response?.data?.data;
            // console.log(data);
            setUserSummaryInfo({
                "repayment_total":data?.repayment?.total,
                "repayment_total_amount":data?.repayment?.total_amount,

                "emi_total":data?.emi?.total,
                "emi_total_amount":data?.emi?.total_amount,
                
                "splitwise_total":data?.splitwise?.total,
                "splitwise_ows_status":data?.splitwise?.ows_status,

                "grand_total":data?.grand_total,
            });
        }  
        setLoading(false);
        
        //console.log(response);
    }


    const loadUpcomingPayments = async (id:Number) =>{
        setLoadingUpcoming(true);
        let start_date = getValues("start_date");
        let end_date = getValues("end_date");

        setUpcomingPayments({
            "repayments":[],
            "emi":[]
        });
        let response = await fetchRequest({
            "auth":true,
            "method":"POST",
            "path":"repayment/overall/upcoming",
            "body":{
                "user_id":id,
                "start_date":format(start_date, "yyyy-MM-dd"),
                "end_date":format(end_date, "yyyy-MM-dd")
            }
        });
        
        if (response?.request){
            let data = response?.data?.data;

            setUpcomingPayments({
                "repayments":data?.repayments,
                "emi_generated":data?.emi?.GENERATED,
                "emi_not_generated":data?.emi?.NOT_GENERATED,
            });
        }

        setLoadingUpcoming(false);
        // console.log(response);
    }

    const onSubmit = (data) => {
        //console.log(format(data.start_date, "yyyy-MM-dd"));
        //console.log(format(data.end_date, "yyyy-MM-dd"));
        loadUpcomingPayments(userInfo?.id);
    };

    useEffect(()=>{
        loadUserSummary(userInfo?.id);
        loadUpcomingPayments(userInfo?.id);

    },[userInfo]);

    return(
        <>
        <div className="border-1 border-slate-700 rounded-xl px-2 bg-green-900/10 min-h-100">
            {/* <p className="text-center text-white p-2">Amal CS</p> */}
            <div className="flex justify-between items-center gap-2">
                <h1 className="font-bold p-2 text-xl flex justify-start items-center gap-2"><FaRegUser/> {userInfo?.name}</h1>
                <button className="cursor-pointer" onClick={clearSelection}><IoIosClose size={30}/></button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 border-t-1 border-t-slate-800 pt-2">
                <div className="col-span-1">
                    <SummaryCards loading={loading} title="Repayment" total={userSummaryInfo?.repayment_total} total_amount={userSummaryInfo?.repayment_total_amount} icon={<LuRefreshCw size={40}/>} customClass="border-yellow-800 bg-yellow-950/30"/>
                </div>
                <div className="col-span-1">
                    <SummaryCards loading={loading} title="EMI" total={userSummaryInfo?.emi_total} total_amount={userSummaryInfo?.emi_total_amount} icon={<FaDatabase size={40}/>} customClass="border-blue-800  bg-blue-950/30"/>
                </div>
                
                <div className="col-span-1">
                    <SummaryCards loading={loading} title="Splitwise" total={userSummaryInfo?.splitwise_total} owe_status={userSummaryInfo?.splitwise_ows_status} icon={<FaChartPie size={40}/>} customClass="border-green-800  bg-green-950/30"/>
                </div>
            </div>

            {!loading&&(
                <p className="text-right px-2 py-1">Grand Total : <label className="font-bold">₹{Number(userSummaryInfo?.grand_total).toLocaleString("en-IN")}</label></p>
            )}


            <div>
                <div className="grid grid-cols-1 sm:grid-cols-2 border-b-1 border-b-gray-800 p-2">
                    <div className="col-span-1">
                        <h1 className="font-bold">Upcoming Payments</h1>
                    </div>
                    <div className="col-span-1 flex justify-end">
                        <form className="flex gap-2" onSubmit={handleSubmit(onSubmit)}>
                            <input type="date" 
                                {...register("start_date")} 
                                className="border-1 w-30 sm:w-40 border-slate-600 rounded-sm px-2 bg-slate-800 [&::-webkit-calendar-picker-indicator]:invert-[80%]"/>
                            <input type="date" 
                                {...register("end_date")} 
                                className="border-1 w-30 sm:w-40 border-slate-600 rounded-sm px-2 bg-slate-800 [&::-webkit-calendar-picker-indicator]:invert-[80%]"/>
                            <button type="submit" className="bg-blue-700 active:bg-blue-900 disabled:bg-blue-900 text-amber-50 px-2 py-1 rounded-sm cursor-pointer"><IoIosFunnel/></button>
                        </form>
                    </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2">
                    <div className="col-span-1 p-2 max-h-100 overflow-y-auto custom-overflow-track">
                        {upcomingPayments?.repayments&&(

                            Object.keys(upcomingPayments?.repayments).map(key => (<>
                                <div key={key}>
                                    {upcomingPayments?.repayments[key].map((row,index)=>(
                                        <>
                                        Card : <b>Rs.{Number(row).toLocaleString("en-IN")}</b><br />
                                        </>
                                    ))}
                                  {upcomingPayments?.repayments[key]?.length>1&&(<>
                                    <br />
                                    Total : <b>Rs.{upcomingPayments?.repayments[key]?.reduce((total, row) => total + Number(row), 0).toLocaleString("en-IN")}</b><br/>
                                  </>)}
                                  Payment Date : <b>{formatDate02(key)}</b>
                                </div>
                                <br/>
                                </>
                            ))

                        )}

                        {upcomingPayments?.repayments?.length==0&&loadingUpcoming==false&&(
                            <><p className="text-sm text-gray-600 text-center">No Repayment Entries.</p></>
                        )}
                        {loadingUpcoming&&(
                            <p className="flex gap-1 justify-center items-center"><CgSpinnerTwoAlt size={20} className="animate-spin"/> Loading...</p>
                        )}
                        {/* Repayments Ends */}
                    </div>
                    <div className="col-span-1 max-h-100 overflow-y-auto custom-overflow-track border-l-1 border-l-gray-800 p-2">
                        {/* EMI */}
                        {upcomingPayments?.emi_generated&&(
                            Object.keys(upcomingPayments?.emi_generated).map(key => (<>
                            <div key={key}>
                                {upcomingPayments?.emi_generated[key].map((row,index)=>(
                                    <>
                                    EMI({row?.schedule_principle}/{row?.duration}) : <b>Rs.{Number(row?.schedule_amount).toLocaleString("en-IN")}</b> {row?.schedule_remarks&&(<em>({row?.schedule_remarks})</em>)}<br />
                                    </>
                                ))}
                                {upcomingPayments?.emi_generated[key]?.length>1&&(<>
                                <br />
                                Total : <b>Rs.{upcomingPayments?.emi_generated[key]?.reduce((total, row) => total + Number(row?.schedule_amount), 0).toLocaleString("en-IN")}</b><br/>
                                </>)}
                                Payment Date : <b>{formatDate02(key)}</b>
                            </div>
                            <br/>
                            </>
                            ))
                        )}
                        
                        {upcomingPayments?.emi_generated?.length==0&&upcomingPayments?.emi_not_generated?.length==0&&loadingUpcoming==false&&(
                            <><p className="text-sm text-gray-600 text-center">No EMI Entries.</p></>
                        )}
                        
                        {upcomingPayments?.emi_not_generated?.length>0&&(
                            <p className="font-bold text-red-300">NOT GENERATED</p>
                        )}
                        {upcomingPayments?.emi_not_generated?.map((row,index)=>(
                            <>
                            <div key={index} className="text-amber-200">
                                Amount : <b>Rs.{Number(row?.amount).toLocaleString("en-IN")}</b><br />
                                Remaining : ({row?.paid}/{row?.duration})<br />
                                Payment Date : <b>{formatDate02(row.payment_date)}</b>
                            </div>
                            <br />
                            </>
                        ))}

                        {loadingUpcoming&&(
                            <p className="flex gap-1 justify-center items-center"><CgSpinnerTwoAlt size={20} className="animate-spin"/> Loading...</p>
                        )}
                        {/* EMI Ends*/}
                    </div>
                </div>
            </div>
        </div>
        </>
    );
};

export default UserSummary;