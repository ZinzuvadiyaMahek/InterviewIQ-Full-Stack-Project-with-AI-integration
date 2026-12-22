import { useAuth } from "../hooks/useAuth";
import React from 'react'
import { Navigate } from "react-router";

const Protected = ({children}) => {

    const {loading , user} = useAuth();

    if(loading){
        return (<main><div className="loader"></div></main>)
    }

    if(!user){   // if user is null then no user logged in. So, first logged in then it is allowed to access home page.
        return <Navigate to={"/login"}/>
    }

    return children;
}

export default Protected;
