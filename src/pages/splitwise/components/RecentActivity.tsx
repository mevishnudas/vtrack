import { useEffect, useState } from "react";
import { format, parseISO } from "date-fns";
import { CgSpinnerTwoAlt } from "react-icons/cg";
import { fetchRequest } from "../../../services/Fetch";

// Response row of splitwise/expense/recent
type RecentTransaction = {
    id:number,
    date:string,                 // "2026-11-28 21:21:42"
    amount:string,               // "175.00"
    remarks:string|null,
    payment_mode:string,         // "REGULAR" | "SETTLE_UP"
    user_id:number,
    name:string,
    ows_status:"OWS_YOU"|"YOU_OWS"
};

type RecentActivityProps = {
    loadFriendTransaction:(params:{id:number})=>void
};

const RecentActivity = ({loadFriendTransaction}:RecentActivityProps) =>{

    const [loading,setLoading] = useState(true);
    const [recentList,setRecentList] = useState<RecentTransaction[]>([]);

    const loadRecentActivity = async () =>{
        setLoading(true);

        let response = await fetchRequest({
            path:"splitwise/expense/recent",
            auth:true,
            method:"GET"
        });

        if(response.request){
            setRecentList((response.data as any)?.data ?? []);
        }
        setLoading(false);
    }

    useEffect(()=>{
        loadRecentActivity();
    },[]);

    // Same logic as transactions/Transactions.tsx
    // ows_status OWS_YOU = you paid (payment_type PAID), YOU_OWS = you received
    const transactionType = (row:RecentTransaction) =>{
        const paid = row.ows_status==="OWS_YOU";

        if(row.payment_mode==="SETTLE_UP"){
            return {
                label: paid?"Paid":"Received",
                labelColor:"text-cyan-300",
                rowBg:"bg-green-950"
            };
        }

        return paid
            ? { label:"You lent", labelColor:"text-green-300", rowBg:"" }
            : { label:"You borrowed", labelColor:"text-red-300", rowBg:"" };
    }

    if(loading){
        return(
            <div className="flex justify-center items-center gap-2 py-4 text-sm text-gray-300">
                <CgSpinnerTwoAlt className="animate-spin" /> Loading...
            </div>
        );
    }

    if(recentList.length===0){
        return <p className="px-2 py-4 text-center text-sm text-gray-400">No recent activity.</p>;
    }

    return(
        <ul>
            {recentList.map((row)=>{
                const type = transactionType(row);
                return(
                <li key={row.id}
                    className={`${type.rowBg} px-2 py-1 border-b-1 border-slate-700 hover:bg-slate-700 cursor-pointer flex justify-between items-center gap-2`}
                    onClick={()=>loadFriendTransaction({id:row.user_id})}
                >
                    <div className="min-w-0">
                        <p className="truncate text-sm font-bold">{row.name}</p>
                        {row.remarks?.trim()&&(
                            <p className="text-sm text-gray-300 truncate" title={row.remarks}>{row.remarks}</p>
                        )}
                        <p className="text-xs text-gray-400">
                            {format(parseISO(row.date), "dd-MMM-yyyy")} | {format(parseISO(row.date), "hh:mm a")}
                        </p>
                    </div>
                    <div className="shrink-0 text-right">
                        <p className={`text-xs ${type.labelColor}`}>{type.label}</p>
                        <p className="font-bold text-white">
                            ₹ {Number(row.amount).toLocaleString("en-IN")}
                        </p>
                    </div>
                </li>
                );
            })}
        </ul>
    );
};

export default RecentActivity;
