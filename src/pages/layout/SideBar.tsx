import { useNavigate, useLocation } from "react-router-dom";
import { MdDashboard } from "react-icons/md";
import { SlCalender } from "react-icons/sl";
import { useState } from "react";
import { MdKeyboardArrowRight } from "react-icons/md";
import { TbMailDollar } from "react-icons/tb";
import { IoSettingsOutline,IoWalletOutline } from "react-icons/io5";
import { CiCreditCard1 } from "react-icons/ci";
type props ={
    setSideBarShow:any,
    sideBarShow:boolean
};
const SideBar = ({setSideBarShow,sideBarShow}:props) =>{
    const navigate = useNavigate();
    const [openedMenu,setOpenMenu] = useState("");
    const { pathname } = useLocation();

    // Derived from the URL so it stays in sync with any navigation (sidebar, bottom nav, back button)
    const activeMenu =
        pathname === "/" ? "dash"
        : pathname.startsWith("/splitwise") ? "splitwise"
        : pathname.startsWith("/expenses") ? "expenses"
        : pathname.startsWith("/credit-card") ? "creditcard"
        : pathname.startsWith("/repayment") ? "repayment"
        : pathname.startsWith("/settings") ? "settings"
        : "";

    const closeSideBar = () =>{
        setSideBarShow(false);
    }

    const navScreen = (page:string,name:string) =>{
        closeSideBar();

        navigate(page);
    }

    const toggleMenu = (menu:string) =>{

        if(menu==openedMenu){
            setOpenMenu("");
        }else{
            setOpenMenu(menu)
        }
    }

    // Styles
    const itemClass = (name:string) =>
        `group relative mx-3 flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium cursor-pointer select-none transition-colors
         ${activeMenu===name
            ?"bg-amber-500/15 text-amber-400"
            :"text-slate-300 hover:bg-white/5 hover:text-white"}`;

    const activeBar = (name:string) =>
        activeMenu===name && <span className="absolute -left-3 top-1/2 h-6 w-1 -translate-y-1/2 rounded-r bg-amber-500"></span>;

    const subItemClass = "flex items-center gap-2 rounded-md px-3 py-2 text-sm text-slate-400 cursor-pointer select-none transition-colors hover:bg-white/5 hover:text-white before:h-1.5 before:w-1.5 before:rounded-full before:bg-slate-600 hover:before:bg-amber-500";

    const arrow = (menu:string) =>
        <MdKeyboardArrowRight size={18} className={`ml-auto transition-transform duration-300 ${openedMenu == menu?"rotate-90":""}`}/>;

    const subMenuClass = (menu:string) =>
        `ml-9 mr-3 overflow-hidden border-l border-slate-700/70 pl-2 transition-all duration-300 ease-in-out ${openedMenu == menu ? "max-h-40 opacity-100 mt-1" : "max-h-0 opacity-0"}`;

    return(
        <>
            <div className={`bg-black/40 backdrop-blur-[2px] fixed top-0 h-screen w-screen z-10
                                duration-500
                                ${sideBarShow?"opacity-100 pointer-events-auto":"opacity-0 pointer-events-none"}
                            `} onClick={closeSideBar}>


                <div className={`absolute flex h-screen w-64 flex-col border-r border-white/5 bg-slate-900 shadow-2xl
                                    duration-350
                                    ${sideBarShow?"translate-x-0":"-translate-x-full"}
                                `} onClick={(e) => e.stopPropagation()}>

                    {/* Brand */}
                    <div className="flex items-center gap-3 border-b border-white/5 px-5 py-4">
                        <img src={`${import.meta.env.VITE_BASE}/assets/images/vtrack.png`} alt="VTrack" className="h-9 w-9 object-contain" />
                        <h2 className="text-lg font-bold tracking-wider text-white">VTrack</h2>
                    </div>

                    {/* Menu */}
                    <nav className="flex-1 overflow-y-auto custom-overflow-track py-4 space-y-1">
                        <p className="px-6 pb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">Menu</p>

                        <div onClick={()=>navScreen('/','dash')} className={itemClass("dash")}>{activeBar("dash")}<MdDashboard size={20}/> Dashboard</div>
                        <div onClick={()=>navScreen('splitwise','splitwise')} className={itemClass("splitwise")}>{activeBar("splitwise")}<TbMailDollar size={20}/> Splitwise</div>
                        <div onClick={()=>navScreen('expenses','expenses')} className={itemClass("expenses")}>{activeBar("expenses")}<IoWalletOutline size={20}/> Expenses</div>
                        <div onClick={()=>navScreen('credit-card','creditcard')} className={itemClass("creditcard")}>{activeBar("creditcard")}<CiCreditCard1 size={20}/> Credit Cards</div>

                        <div onClick={()=>toggleMenu('repayment')} className={itemClass("repayment")}>
                            {activeBar("repayment")}<SlCalender size={18}/> Repayment {arrow("repayment")}
                        </div>

                        <div className={subMenuClass("repayment")}>
                            <ul className="space-y-0.5 py-1">
                                <li onClick={()=>navScreen('/repayment','repayment')} className={subItemClass}>Repayment</li>
                                <li onClick={()=>navScreen('/repayment/emi','repayment')} className={subItemClass}>EMI</li>
                                <li onClick={()=>navScreen('/repayment/summary','repayment')} className={subItemClass}>Summary</li>
                            </ul>
                        </div>

                        <p className="px-6 pt-4 pb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">General</p>

                        <div onClick={()=>toggleMenu('settings')} className={itemClass("settings")}>
                            {activeBar("settings")}<IoSettingsOutline size={20}/> Settings {arrow("settings")}
                        </div>

                        <div className={subMenuClass("settings")}>
                            <ul className="space-y-0.5 py-1">
                                <li onClick={()=>navScreen('/settings/users','settings')} className={subItemClass}>Users</li>
                            </ul>
                        </div>

                    </nav>

                    {/* Footer */}
                    <div className="border-t border-white/5 px-5 py-3 text-xs text-slate-500">© {new Date().getFullYear()} VTrack</div>

                </div>
            </div>
        </>
    )

};

export default SideBar;
