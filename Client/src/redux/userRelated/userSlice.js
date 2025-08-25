import { createSlice } from '@reduxjs/toolkit';

// Initial state for the user slice
const initialState = {
    status: 'idle', // Tracks the status of authentication or data operations ('idle', 'loading', etc.)
    userDetails: [], // Stores details of users (empty by default)
    tempDetails: [], // Temporary storage for user details (e.g., while updating)
    loading: false, // Boolean flag to indicate if a request is in progress
    currentUser: JSON.parse(localStorage.getItem('user')) || null, // Retrieves the current user from localStorage (if available), otherwise null
    currentRole: (JSON.parse(localStorage.getItem('user')) || {}).role || null, // Retrieves the role of the current user from localStorage, defaults to null if not present
    error: null, // Stores any error messages related to authentication or requests
    response: null, // Stores the response from an API request
    darkMode: true // Boolean flag to track if dark mode is enabled or disabled (defaults to enabled)
};

// Create a slice of the Redux store named 'user'
const userSlice = createSlice({
    name: 'user', // Name of the slice
    initialState, // The initial state defined above
    reducers: { // Defines different actions to modify the state
        // When an authentication request starts
        authRequest: (state) => {
            state.status = 'loading'; // Set status to 'loading' to indicate that the authentication request is in progress
        },
        // Resets the state to 'idle' and clears any previous response
        underControl: (state) => {
            state.status = 'idle'; // Set status back to 'idle' after an operation completes
            state.response = null; // Clear any previous response
        },
        // Handles the successful addition of details
        stuffAdded: (state, action) => {
            state.status = 'added'; // Set status to 'added' to indicate new data has been successfully added
            state.response = null; // Clear any previous response
            state.error = null; // Clear any previous error
            state.tempDetails = action.payload; // Update temporary details with new data from the action's payload
        },
        // Handles successful authentication
        authSuccess: (state, action) => {
            state.status = 'success'; // Set status to 'success' to indicate authentication succeeded
            state.currentUser = action.payload; // Update currentUser with the user data from the action's payload
            state.currentRole = action.payload.role; // Set the user's role from the payload
            localStorage.setItem('user', JSON.stringify(action.payload)); // Save the user data to localStorage
            state.response = null; // Clear any previous response
            state.error = null; // Clear any previous error
        },
        // Handles failed authentication (e.g., wrong credentials)
        authFailed: (state, action) => {
            state.status = 'failed'; // Set status to 'failed' to indicate that the authentication attempt failed
            state.response = action.payload; // Store the failure response message in state
        },
        // Handles authentication error (e.g., server error)
        authError: (state, action) => {
            state.status = 'error'; // Set status to 'error' to indicate there was an error during authentication
            state.error = action.payload; // Store the error message in state
        },
        // Logs out the user
        authLogout: (state) => {
            localStorage.removeItem('user'); // Remove user data from localStorage
            state.currentUser = null; // Set the current user to null, indicating no user is logged in
            state.status = 'idle'; // Reset status to 'idle'
            state.error = null; // Clear any previous error
            state.currentRole = null; // Clear the user's role
        },
        // Handles successful data fetching for user details
        doneSuccess: (state, action) => {
            state.userDetails = action.payload; // Store the fetched user details in state
            state.loading = false; // Set loading to false, indicating the data has been fetched
            state.error = null; // Clear any previous error
            state.response = null; // Clear any previous response
        },
        // Handles successful deletion of a user or resource
        getDeleteSuccess: (state) => {
            state.loading = false; // Set loading to false after deletion completes
            state.error = null; // Clear any previous error
            state.response = null; // Clear any previous response
        },
        // Initiates a fetch request (e.g., for user data)
        getRequest: (state) => {
            state.loading = true; // Set loading to true to indicate a request is in progress
        },
        // Handles failed fetch request (e.g., no data returned)
        getFailed: (state, action) => {
            state.response = action.payload; // Store the failure response message
            state.loading = false; // Set loading to false after the failed request
            state.error = null; // Clear any previous error
        },
        // Handles an error that occurred during a fetch request
        getError: (state, action) => {
            state.loading = false; // Set loading to false
            state.error = action.payload; // Store the error message in state
        },
        // Toggles dark mode
        toggleDarkMode: (state) => {
            state.darkMode = !state.darkMode; // Toggle the darkMode flag between true and false
        }
    },
});

// Exporting the actions (functions to dispatch the reducers)
export const {
    authRequest,
    underControl,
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
    toggleDarkMode
} = userSlice.actions;

// Exporting the reducer, which will be used to manage the 'user' slice of the state in the Redux store
export const userReducer = userSlice.reducer;
