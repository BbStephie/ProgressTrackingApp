import axios from 'axios'; 
import {
    authRequest,
    stuffAdded,
    authSuccess,
    authFailed,
    authError,
    authLogout,
    doneSuccess,
    getDeleteSuccess,
    getRequest,
    getFailed,
    getError,
} from './userSlice';

const REACT_APP_BASE_URL = "http://localhost:5000";

// Action to log in a user based on fields (e.g., email/password) and role (e.g., 'trainee', 'trainer').
export const loginUser = (fields, role) => async (dispatch) => {
    dispatch(authRequest());
    // Dispatches an action indicating that a login request has started (sets a loading state).

    try {
        // Sends a POST request to the login endpoint with the user credentials.
        const result = await axios.post(`${REACT_APP_BASE_URL}/${role}Login`, fields, {
            headers: { 'Content-Type': 'application/json' },
        });
        // If the response contains a role, the login is successful, and the user data is dispatched to the Redux store.
        if (result.data.role) {
            dispatch(authSuccess(result.data));
        } else {
            // Otherwise, dispatches a failure action with an error message.
            dispatch(authFailed(result.data.message));
        }
    } catch (error) {
        // If the API request fails, dispatches an action indicating an error occurred.
        dispatch(authError(error));
    }
};

// Action to register a user based on fields and role (e.g., 'trainee', 'trainer').
export const registerUser = (fields, role) => async (dispatch) => {
    dispatch(authRequest());
    // Dispatches an action indicating that a registration request has started.

    try {
        // Sends a POST request to the registration endpoint.
        const result = await axios.post(`${REACT_APP_BASE_URL}/${role}Reg`, fields, {
            headers: { 'Content-Type': 'application/json' },
        });
        // If the response contains a `schoolName`, it's considered a successful registration, and the user data is dispatched.
        if (result.data.schoolName) {
            dispatch(authSuccess(result.data));
        }
        // If the response contains a `school` property, a different success action is dispatched.
        else if (result.data.school) {
            dispatch(stuffAdded());
        }
        else {
            // Otherwise, dispatches a failure action with the error message.
            dispatch(authFailed(result.data.message));
        }
    } catch (error) {
        // If the request fails, dispatches an error action.
        dispatch(authError(error));
    }
};

// Action to log out the user.
export const logoutUser = () => (dispatch) => {
    dispatch(authLogout());
    // Dispatches an action to log the user out. This would usually clear the user's session data from the store.
};

// Action to fetch user details based on ID and endpoint (address).
export const getUserDetails = (id, address) => async (dispatch) => {
    dispatch(getRequest());
    // Dispatches an action to indicate a request for user details has started.

    try {
        // Sends a GET request to retrieve user details by ID from the specified endpoint.
        const result = await axios.get(`${REACT_APP_BASE_URL}/${address}/${id}`);
        // If the data is received successfully, dispatches the result to the store.
        if (result.data) {
            dispatch(doneSuccess(result.data));
        }
    } catch (error) {
        // If the request fails, dispatches an error action.
        dispatch(getError(error));
    }
}

// A commented-out function to delete a user (disabled for now).
export const deleteUser = (id, address) => async (dispatch) => {
    dispatch(getRequest());
    // Dispatches an action indicating that a delete request has started.

    try {
        // Sends a DELETE request to delete a user by ID.
        const result = await axios.delete(`${process.env.REACT_APP_BASE_URL}/${address}/${id}`);
        // If the response contains a message, dispatches a failure action with that message.
        if (result.data.message) {
            dispatch(getFailed(result.data.message));
        } else {
            // Otherwise, dispatches a success action for successful deletion.
            dispatch(getDeleteSuccess());
        }
    } catch (error) {
        // Dispatches an error action if the request fails.
        dispatch(getError(error));
    }
}

// Function to delete a user, but the functionality is currently disabled.
// export const deleteUser = (id, address) => async (dispatch) => {
//     dispatch(getRequest());
//     // Dispatches an action indicating a request to delete the user has started.
    
//     // Dispatches a failure action with a message indicating that the delete function is disabled.
//     dispatch(getFailed("Sorry the delete function has been disabled for now."));
// }

// Action to update a user based on fields, ID, and address.
export const updateUser = (fields, id, address) => async (dispatch) => {
    dispatch(getRequest());
    // Dispatches an action to indicate a user update request has started.

    try {
        // Sends a PUT request to update the user's information.
        const result = await axios.put(`${REACT_APP_BASE_URL}/${address}/${id}`, fields, {
            headers: { 'Content-Type': 'application/json' },
        });
        // If the response contains a `schoolName`, the update is considered successful, and the user data is dispatched.
        if (result.data.schoolName) {
            dispatch(authSuccess(result.data));
        }
        else {
            // Otherwise, dispatches the result of the update.
            dispatch(doneSuccess(result.data));
        }
    } catch (error) {
        // Dispatches an error action if the request fails.
        dispatch(getError(error));
    }
}

// Action to add new data (e.g., creating new entities) based on fields and address.
export const addStuff = (fields, address) => async (dispatch) => {
    dispatch(authRequest());
    // Dispatches an action indicating a request to add new stuff has started.

    try {
        // Sends a POST request to create new data.
        const result = await axios.post(`${REACT_APP_BASE_URL}/${address}Create`, fields, {
            headers: { 'Content-Type': 'application/json' },
        });

        // If the response contains a message, dispatches a failure action with that message.
        if (result.data.message) {
            dispatch(authFailed(result.data.message));
        } else {
            // Otherwise, dispatches a success action indicating the new stuff has been added.
            dispatch(stuffAdded(result.data));
        }
    } catch (error) {
        // If the request fails, dispatches an error action.
        dispatch(authError(error));
    }
};

