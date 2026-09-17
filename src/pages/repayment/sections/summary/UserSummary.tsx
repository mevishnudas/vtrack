import { LuRefreshCw } from "react-icons/lu";
import { FaDatabase,FaChartPie } from "react-icons/fa";
import { FaRegUser } from "react-icons/fa";
import { useEffect, useState } from "react";
import { fetchRequest } from "../../../../services/Fetch";
import Skeleton from 'react-loading-skeleton';
import { IoIosClose,IoIosFunnel } from "react-icons/io";
import ReactMarkdown from "react-markdown";
import { formatDate02 } from "../../../../utils/DateFormat";

type UserSummaryProps = {
    userInfo:any[],
    clearSelection:Function
}
const UserSummary = ({userInfo,clearSelection}:UserSummaryProps) =>{
    const [userSummaryInfo,setUserSummaryInfo] = useState();
    const [loading,setLoading] = useState(false);
    const [upcomingPayments,setUpcomingPayments] = useState({
        "repayments":[],
        "emi":[]
    });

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

    
    // const upcoming_repayments = `
    // Card : **27,546**  
    // Customer : **John**

    // Status : **Active**
    // `;

    const loadUpcomingPayments = async (id:Number) =>{
        // alert(id);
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
                "start_date":"2026-09-01",
                "end_date":"2026-09-20"
            }
        });
        
        if (response?.request){
            let data = response?.data?.data;

            // console.log(data?.repayments)
            // let repayments = data?.repayments;
            // Object.keys(repayments).forEach(key => {
            //     console.log(key, repayments[key]);
            // });

            // console.log(test);
            // let repayments = [];
            // data?.repayments.forEach(element => {
            //     console.log(element)
            // });
            setUpcomingPayments({
                "repayments":data?.repayments,
                "emi":[]
            });
        }
        // console.log(response);
    }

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
                <div className="flex justify-between border-b-1 border-b-gray-800 p-2">
                    <h1 className="font-bold">Upcoming Payments</h1>
                    <div className="flex gap-2">
                        <input type="date" className="border-1 border-slate-600 rounded-sm px-2 bg-slate-800 [&::-webkit-calendar-picker-indicator]:invert-[80%]"/>
                        <input type="date" className="border-1 border-slate-600 rounded-sm px-2 bg-slate-800 [&::-webkit-calendar-picker-indicator]:invert-[80%]"/>
                        <button className="bg-blue-700 active:bg-blue-900 disabled:bg-blue-900 text-amber-50 px-2 py-1 rounded-sm cursor-pointer"><IoIosFunnel/></button>
                    </div>
                </div>
                <div className="grid grid-cols-2">
                    <div className="col-span-1 p-2">
                        {upcomingPayments?.repayments&&(

                            Object.keys(upcomingPayments?.repayments).map(key => (<>
                                <div key={key}>
                                    {upcomingPayments?.repayments[key].map((row,index)=>(
                                        <>
                                        Card : <b>{Number(row).toLocaleString("en-IN")}</b><br />
                                        </>
                                    ))}
                                  Payment Date : <b>{formatDate02(key)}</b>
                                </div>
                                <br/>
                                </>
                            ))

                        )}
                        
                        {/* <br/>
                        <div>
                            Card : <b>5,546</b><br />
                            Card : <b>3,221</b><br/>
                            Payment Date : <b>Sep 28</b>
                        </div> */}
                        {/* Repayments Ends */}
                    </div>
                    <div className="col-span-1 border-l-1 border-l-gray-800 p-2">
                        {/* EMI */}
                        <div>
                            EMI(1/3) : Rs.789 <em>(inc.pr.fee)</em><br/>
                            Payment Date : <b>Sep 28</b>
                        </div>
                        <br/>
                        <div>
                            EMI(1/3) : Rs.789 <em>(inc.pr.fee)</em><br/>
                            Payment Date : <b>Sep 28</b>
                        </div>
                        {/* EMI Ends*/}
                    </div>
                </div>
            </div>
        </div>
        </>
    );
};

export default UserSummary;