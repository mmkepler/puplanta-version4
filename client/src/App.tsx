import { Routes, Route } from 'react-router-dom';
import { createClient } from '@supabase/supabase-js';
import About from './components/About.js';
import Account from './components/Account.js';
import CheckEmail from './components/CheckEmail.js';
import Home from './components/Home.js';
import Parks from './components/Parks.js';
import Park from "./components/Park.js";
import Stores from './components/Stores.js';
import Store from "./components/Store.js";
import Header from './components/Header.js';
import Footer from './components/Footer.js';
import SignIn from './components/SignIn.js';
import SignUp from './components/SignUp.js';
import PasswordChange from './components/PasswordChange.js';
import ResetPassword from './components/ResetPassword.js';
import NotFound from './components/NotFound.js';
import Validate from './components/Validate.js';
import "./styles/App.css";
import ProtectedRoute from './lib/ProtectedRoute.jsx';
import Privacy from './components/Privacy.js';

function App() {
 
  return (
    <>
      <Header/>
        <main id="main"> 
          <Routes>
            <Route path="/" element={<Home/>}/>
            <Route path="/about" element={<About/>}/>
            <Route path="/parks" element={<Parks/>}/>
            <Route path="/parks/:id" element={<Park/>}/>
            <Route path="/stores" element={<Stores/>}/>
            <Route path="/stores/:id" element={<Store/>}/>
            
            <Route path="/account" element={
              <ProtectedRoute>
                <Account/>
              </ProtectedRoute>
              }/>
            <Route path="/password-change" element={
            <ProtectedRoute>
              <PasswordChange/>
            </ProtectedRoute>}/>
            <Route path="/password-reset" element={<ResetPassword/>}/>
            <Route path="/validate" element={<Validate/>} />
            <Route path="/signin" element={<SignIn/>}/>
            <Route path="/signup" element={<SignUp/>}/>
            <Route path="/checkemail" element={<CheckEmail/>}/>
            <Route path="privacy" element={<Privacy/>}/>
            <Route path="*" element={<NotFound/>}/>
          </Routes>
        </main>
      <Footer/> 
    </>
  )
};

export default App;
