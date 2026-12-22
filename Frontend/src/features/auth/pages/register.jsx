import React from 'react'
import "../auth.form.scss";
import {useNavigate , Link} from 'react-router'
import { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import "/src/style/loader.scss"

const Register = () => {

  const {loading , handleRegister} = useAuth();

  const [username , setUsername] = useState("");
  const [email , setEmail] = useState("");
  const [password , setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const Navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage("");
    try {
      await handleRegister({username , email , password});   // call handleRegister function from useAuth file in hooks folder with passing username , password and email as an argument.
      Navigate('/');
    } catch (err) {
      setErrorMessage(err.response?.data?.message || "Unable to register. Please try again.");
    }
  }

  if(loading){
    return (
      <main className="auth-page auth-loading">
        <div className="loader" role="status" aria-label="Loading" />
      </main>
    );
  }

  return (
    <main className="auth-page">
      <div className="auth-layout">
        <section className="auth-intro" aria-label="Interview preparation workspace">
          <p className="auth-eyebrow">Interview preparation workspace</p>
          <h1>Prepare with clarity.<br /><span>Show up ready.</span></h1>
          <p className="auth-intro-copy">
            Build confidence with personalized interview questions and a focused preparation plan.
          </p>
          <div className="auth-benefits" aria-label="Workspace features">
            <p className="auth-benefit"><span>01</span>Role-specific interview questions</p>
            <p className="auth-benefit"><span>02</span>A focused 7-day preparation roadmap</p>
          </div>
        </section>

        <section className="auth-card" aria-labelledby="register-title">
          <p className="auth-card-eyebrow">Get started</p>
          <h2 id="register-title">Create your account</h2>
          <p className="auth-card-description">Set up your account to start preparing with a plan tailored to you.</p>

          <form className="auth-form" onSubmit={handleSubmit}>
            <div className="auth-input-group">
              <label htmlFor="username">Username</label>
              <input
                onChange={(e) => {setUsername(e.target.value); setErrorMessage("");}}
                type="text"
                id="username"
                name="username"
                placeholder="Enter your username"
                required
              />
            </div>

            <div className="auth-input-group">
              <label htmlFor="email">Email</label>
              <input
                onChange={(e) => {setEmail(e.target.value); setErrorMessage("");}}
                type="email"
                id="email"
                name="email"
                placeholder="Enter your email address"
                required
              />
            </div>

            <div className="auth-input-group">
              <label htmlFor="password">Password</label>
              <input
                onChange={(e) => {setPassword(e.target.value); setErrorMessage("");}}
                type="password"
                id="password"
                name="password"
                placeholder="Create a password"
                required
              />
            </div>

            {errorMessage && <p className="auth-message" role="alert">{errorMessage}</p>}

            <button className="button primary-button auth-submit" type="submit">
              Register <span aria-hidden="true">→</span>
            </button>
          </form>

          <p className="auth-switch">Already have an account? <Link to="/login">Login</Link></p>
        </section>
      </div>
    </main>
  )
}

export default Register
