import { useContext , useEffect} from "react";
import { AuthContext } from "../auth.context";
import {login , register , logout , getMe} from "../services/auth.api";

export const useAuth = () => {

    const context = useContext(AuthContext);
    const {user , setUser , loading , setLoading} = context;

    const handleLogin = async ({email , password}) => {
        setLoading(true);
        try{
            const data = await login({email , password});
            setUser(data.user);
        }catch(err){
            throw err;
        }finally{
            setLoading(false);
        }
    }

    const handleRegister = async ({username , email , password}) => {
        setLoading(true);
        try{
            const data = await register({username , email , password});
            setUser(data.user);
        }catch(err){
            console.log( "Register Error:", err.response?.data || err.message);
            throw err;
        }finally{
            setLoading(false);
        }
    }

    const handleLogout = async () => {
        setLoading(true);
        try{
            const data = await logout();
            setUser(null);
        }catch(err){

        }finally{
            setLoading(false);
        }
    }

    // useEffect() :- specially used for set user and get user when refresh means page is reloaded. Because when page is reloaded then user state is null because it is not persistent. So, we need to get user from backend and set it in user state.
    useEffect(() => {

        const getAndSetUser = async () => {
            try{
                const data = await getMe();
                setUser(data.user);
            }catch(err){
                setUser(null);
                console.log("Get User Error:", err.response?.data || err.message);
            }finally{
                setLoading(false);
            }
        }

        getAndSetUser();
        
    } , []);

    return {user , loading , handleRegister , handleLogin , handleLogout}

}