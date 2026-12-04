import { Routes, Route } from 'react-router-dom';
import { createClient } from '@supabase/supabase-js';
import About from './components/About.jsx';
import Account from './components/Account.jsx';
import CheckEmail from './components/CheckEmail.jsx';
import Home from './components/Home.jsx';
import Parks from './components/Parks.jsx';
import Park from "./components/Park.jsx";
import Stores from './components/Stores.jsx';
import Store from "./components/Store.jsx";
import Header from './components/Header.jsx';
import Footer from './components/Footer.jsx';
import SignIn from './components/SignIn.jsx';
import SignUp from './components/SignUp.jsx';
import PasswordChange from './components/PasswordChange.jsx';
import ResetPassword from './components/ResetPassword.jsx';
import NotFound from './components/NotFound.jsx';
import Validate from './components/Validate.jsx';
import "./styles/App.css";
import ProtectedRoute from './lib/ProtectedRoute.jsx';
import Privacy from './components/Privacy.jsx';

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
