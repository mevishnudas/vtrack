import {getUserData,deleteUserData} from "../store/Store";

type parameters = {
    path:string,
    method:string,
    body:object,
    content_type?:string
};

const openRequest = async (params:parameters) =>{

    let response = {
        request:false,
        data:null
    }
    
    try {
        
        const res = await fetch(`${import.meta.env.VITE_BASE_URL}`+params.path, {
            method: params.method,
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(params.body),
        });

        if (res.status==200) {
            response.request = true;
            response.data = await res.json();
        }else{
            response.request = false;
            response.data = await res.json();
        }

        return response;   

    } catch (err:any) {

        response.request = false;
        response.data = err;

        return response;
    }

};



type parameters02 = {
    path:string,
    method:string,
    auth:boolean,
    body?:object,
    content_type?:string
};

const fetchRequest = async (params:parameters02) =>{

    let response = {
        request:false,
        data:null
    }

    try {
        
        let headers : {"Content-Type":string,Authorization?:string}= {
            "Content-Type": "application/json",
        }

        //Add Token
        if(params.auth){

            let userData = await getUserData();
            if(!userData){
                await reLogin();
            }

            headers.Authorization = "Bearer "+userData.token;
            //console.log(userData.token);
        }

        let pass_params:RequestInit = {
            method: params.method,
            headers: headers,
            //body: JSON.stringify(params.body),
            // ...(params.body && { body: JSON.stringify(params.body) }),
        }

        if(params.body){
            pass_params.body = JSON.stringify(params.body);
        }
        
        const res = await fetch(`${import.meta.env.VITE_BASE_URL}`+params.path,pass_params);

        switch (res.status) {
            case 200:
                response.request = true;
                response.data = await res.json();
                break;
        
            case 403:
                await reLogin();
                break;
            default:
                response.request = false;
                response.data = await res.json();
                break;
        }

        return response;

    } catch (error) {
        response.request = false;
        (response.data as any) = error;

        return response;
    }

}

const reLogin = async () =>{
    // Fire-and-forget logout call; don't wait for the response.
    // Uses plain fetch (not fetchRequest) to avoid recursing into reLogin on 403.
    try {
        const userData = await getUserData();
        if(userData?.token){
            fetch(`${import.meta.env.VITE_BASE_URL}logout`, {
                method: "GET",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: "Bearer "+userData.token,
                },
                keepalive: true, // lets the request survive the page redirect below
            }).catch(() => {});
        }
    } catch {
        // ignore – logout must never block the redirect
    }

    await deleteUserData();
    window.location.replace(`${import.meta.env.VITE_BASE}/login`);
}

export {openRequest,fetchRequest,reLogin};