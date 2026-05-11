import { LOGIN_USER_ERROR, LOGIN_USER_LOADING, LOGIN_USER_SUCCESS, LOGOUT} from "./user.types"

const getInitialState = () => {
    const savedToken = localStorage.getItem("scrumTrackerToken")

    return {
        token:savedToken,
        auth:Boolean(savedToken),
        loading:false,
        error:false
    }
}

export default function userReducer(state=getInitialState(),action){

    const {type,payload} = action

    switch(type){

        case LOGIN_USER_LOADING:{

            return {
                ...state , loading:true
            }
        }

        case LOGIN_USER_SUCCESS:{
            localStorage.setItem("scrumTrackerToken", payload)
            return {
                ...state, loading:false, error:false, token:payload,auth:true
            }
        }

        case LOGIN_USER_ERROR:{
            return {
                ...state , loading:false,error:true
            }
        }
        case LOGOUT :{
            localStorage.removeItem("scrumTrackerToken")
            return getInitialState()
        }
        

        default:{
            return state
        }
  



    }

}
