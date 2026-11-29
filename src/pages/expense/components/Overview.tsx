import Skeleton from "react-loading-skeleton";
// import { GiPieChart } from "react-icons/gi";
import { IoCalendarClearOutline, IoCalendarOutline, IoCalendarNumberOutline, IoTodayOutline } from "react-icons/io5";

type overviewProps = {
    overViewData:any[],
    overViewLoading:Boolean,
    overViewShowSkeleton:Boolean,
    toggleExpenseSummary:Function,
    selectedPeriod:String
};

const Overview = ({overViewData,overViewLoading,overViewShowSkeleton,toggleExpenseSummary,selectedPeriod}:overviewProps) =>{

    type PeriodBoxProps = {
        title:string,
        amount:number,
        active:boolean,
        theme:{
            icon:any,
            idle:string,
            activeClass:string,
            badge:string,
            amount:string
        }
    }
    const PeriodBox = ({title,amount,active,theme}:PeriodBoxProps) =>{
        const Icon = theme.icon;
        return(
            <div className={`${active?theme.activeClass:theme.idle} flex items-center gap-3 rounded-xl border px-3 py-2.5 select-none transition-all`}>
                <span className={`${theme.badge} flex h-10 w-10 shrink-0 items-center justify-center rounded-full`}>
                    <Icon size={20}/>
                </span>
                <div className="min-w-0">
                    <h1 className="text-[11px] font-semibold uppercase tracking-wider text-slate-300">{title}</h1>
                    <h2 className={`${theme.amount} text-lg font-bold truncate`}>₹ {Number(amount).toLocaleString("en-IN")}</h2>
                </div>
            </div>
        )
    }

    // Tailwind needs full class names, so each period spells its own colors out
    const periods = [
        { key:"this_year", title:"This Year", theme:{
            icon:IoCalendarClearOutline,
            idle:"bg-gradient-to-br from-violet-500/20 to-slate-900 border-violet-500/30 hover:border-violet-400/60",
            activeClass:"bg-gradient-to-br from-violet-500/40 to-slate-900 border-violet-400 ring-1 ring-violet-400/60 shadow-lg shadow-violet-500/20",
            badge:"bg-violet-500/25 text-violet-300", amount:"text-violet-100" }},
        { key:"last_month", title:"Last Month", theme:{
            icon:IoCalendarOutline,
            idle:"bg-gradient-to-br from-sky-500/20 to-slate-900 border-sky-500/30 hover:border-sky-400/60",
            activeClass:"bg-gradient-to-br from-sky-500/40 to-slate-900 border-sky-400 ring-1 ring-sky-400/60 shadow-lg shadow-sky-500/20",
            badge:"bg-sky-500/25 text-sky-300", amount:"text-sky-100" }},
        { key:"this_month", title:"This Month", theme:{
            icon:IoCalendarNumberOutline,
            idle:"bg-gradient-to-br from-amber-500/20 to-slate-900 border-amber-500/30 hover:border-amber-400/60",
            activeClass:"bg-gradient-to-br from-amber-500/40 to-slate-900 border-amber-400 ring-1 ring-amber-400/60 shadow-lg shadow-amber-500/20",
            badge:"bg-amber-500/25 text-amber-300", amount:"text-amber-100" }},
        { key:"today", title:"Today", theme:{
            icon:IoTodayOutline,
            idle:"bg-gradient-to-br from-rose-500/20 to-slate-900 border-rose-500/30 hover:border-rose-400/60",
            activeClass:"bg-gradient-to-br from-rose-500/40 to-slate-900 border-rose-400 ring-1 ring-rose-400/60 shadow-lg shadow-rose-500/20",
            badge:"bg-rose-500/25 text-rose-300", amount:"text-rose-100" }},
    ];

    const SkeletonLayout = () =>{
        return(
            <div className="grid md:grid-cols-4 grid-cols-1 gap-2">
                <div className="col-span-1">
                    <Skeleton 
                        height={60} 
                        baseColor="#1d293d" 
                        highlightColor="#50678c" 
                        count={1}
                    />
                </div>
                <div className="col-span-1">
                    <Skeleton 
                        height={60} 
                        baseColor="#1d293d" 
                        highlightColor="#50678c" 
                        count={1}
                    />
                </div>
                <div className="col-span-1">
                    <Skeleton 
                        height={60} 
                        baseColor="#1d293d" 
                        highlightColor="#50678c" 
                        count={1}
                    />
                </div>
                <div className="col-span-1">
                    <Skeleton 
                        height={60} 
                        baseColor="#1d293d" 
                        highlightColor="#50678c" 
                        count={1}
                    />
                </div>
            </div>
        )
    }
    return(
        <>  
            {overViewLoading&&overViewShowSkeleton&&(<SkeletonLayout/>)}
            
            {!overViewShowSkeleton&&(<>
                <div className="grid md:grid-cols-4 grid-cols-1 gap-2">
                    {periods.map(p=>(
                        <div key={p.key} className="col-span-1 cursor-pointer" onClick={()=>toggleExpenseSummary({period:p.key})}>
                            <PeriodBox title={p.title} amount={overViewData?.[p.key as any]} active={selectedPeriod==p.key} theme={p.theme}/>
                        </div>
                    ))}
                </div>
                
                {/* <div className="pt-1">
                    <p className="text-blue-300 text-xs text-end flex justify-end gap-1 items-center cursor-pointer">
                        <GiPieChart size={18} /> View Summary
                    </p>
                </div> */}
            </>)}
        </>
    )
}
export default Overview;