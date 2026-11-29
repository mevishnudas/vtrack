import { useLocation, useNavigate } from "react-router-dom";
import { MdDashboard } from "react-icons/md";
import { TbMailDollar } from "react-icons/tb";
import { IoWalletOutline, IoCardOutline, IoCalendarOutline } from "react-icons/io5";

// Side navigation items (center Dashboard button is separate)
const navItems = {
    left: [
        { label: "Splitwise", icon: TbMailDollar, path: "/splitwise" },
        { label: "Expenses", icon: IoWalletOutline, path: "/expenses" },
    ],
    right: [
        { label: "Credit Cards", icon: IoCardOutline, path: "/credit-card" },
        { label: "Repayments", icon: IoCalendarOutline, path: "/repayment" },
    ],
};

const Bottom = () =>{
    const navigate = useNavigate();
    const { pathname } = useLocation();
    const homeActive = pathname === "/";

    const renderItem = ({ label, icon: Icon, path }: { label: string, icon: any, path: string }) => {
        const active = pathname === path || pathname.startsWith(path + "/");
        return (
            <button
                key={label}
                type="button"
                onClick={()=>navigate(path)}
                className={`flex flex-1 flex-col items-center justify-center gap-0.5 py-2 transition-colors ${active?"text-amber-500":"text-slate-400 active:text-white"}`}
            >
                <Icon size={22}/>
                <span className="text-[11px]">{label}</span>
            </button>
        );
    };

    return(
        <nav className="md:hidden fixed bottom-0 inset-x-0 z-10 border-t border-white/10 bg-slate-900/95 backdrop-blur-md pb-[env(safe-area-inset-bottom)]">
            <div className="relative flex items-end">
                {navItems.left.map(renderItem)}

                {/* Center home button */}
                <div className="flex flex-1 justify-center">
                    <button
                        type="button"
                        aria-label="Dashboard"
                        onClick={()=>navigate("/")}
                        className={`-mt-6 mb-2 flex h-14 w-14 items-center justify-center rounded-full border-4 border-slate-950 text-white shadow-lg shadow-amber-600/30 transition-colors ${homeActive?"bg-amber-500":"bg-amber-600 active:bg-amber-500"}`}
                    >
                        <MdDashboard size={26}/>
                    </button>
                </div>

                {navItems.right.map(renderItem)}
            </div>
        </nav>
    )
};

export default Bottom;
