import React, { useRef, useState, useContext } from "react";
import emailjs from "@emailjs/browser";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { TranslationContext } from "../App";
import Button from "./Button";
import { portfolioData } from "../data/portfolioData";
import { useLocalizedData } from "../hooks/useLocalizedData";

const ContactSection = () => {
    const t = useContext(TranslationContext);
    const { getLocalized } = useLocalizedData();
    const { about } = portfolioData;
    const form = useRef();

    const [errors, setErrors] = useState({});
    const [formData, setFormData] = useState({
        from_fName: "",
        from_lName: "",
        from_email: "",
        message: "",
    });

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
    };

    const notifySuccess = () => {
        toast.success(t("success-msg") || "Successfully Sent!", {
            position: "top-right",
            autoClose: 4000,
            theme: "light",
        });
        setFormData({ from_fName: "", from_lName: "", from_email: "", message: "" });
    };

    const notifyError = () => {
        toast.error(t("error-msg") || "Something went wrong. Please try again.", {
            position: "top-right",
            autoClose: 4000,
            theme: "light",
        });
    };

    const sendEmail = (e) => {
        e.preventDefault();
        const validationErrors = {};
        if (!formData.from_fName.trim()) validationErrors.from_fName = t("err-fname") || "First name is required";
        if (!formData.from_lName.trim()) validationErrors.from_lName = t("err-lname") || "Last name is required";
        if (!formData.from_email.trim()) {
            validationErrors.from_email = t("err-email-req") || "Email is required";
        } else if (!/\S+@\S+\.\S+/.test(formData.from_email)) {
            validationErrors.from_email = t("err-email-inv") || "Email is not valid";
        }
        if (!formData.message.trim()) validationErrors.message = t("err-msg") || "Message is required";

        setErrors(validationErrors);
        if (Object.keys(validationErrors).length > 0) return;

        emailjs
            .sendForm("service_enfi15m", "template_n6l6t3h", form.current, {
                publicKey: "sdUH7SNu2KnjDZ7j6",
            })
            .then(() => notifySuccess())
            .catch(() => notifyError());
    };

    const inputClass =
        "w-full px-4 py-3 bg-transparent border border-gray-300 dark:border-accent/30 rounded-lg text-sm text-primary dark:text-white placeholder-gray-400 focus:outline-none focus:border-accent transition duration-200 shadow-sm";
    const labelClass = "text-xs font-semibold text-accent uppercase tracking-widest mb-1 block";
    const errorClass = "text-[11px] text-red-400 mt-1";

    return (
        <section id="contact" className="flex flex-col px-4 items-center bg-white dark:bg-[#0a0a0a] transition-colors duration-500">
            <ToastContainer />
            <div className="pb-16 md:pb-24 pt-2 w-full flex justify-center">
                <div className="max-w-4xl w-full mx-auto flex flex-col items-start">

                    {/* Section Header */}
                    <div className="mt-10 md:mt-16 mb-12 w-full">
                        <h2 className="text-2xl font-bold text-primary dark:text-white helvetica-neue mb-0 w-full border-t border-accent/40 pt-8">
                            {t("contact-title") || "Get in Touch"}
                        </h2>
                        <p className="text-[#333] dark:text-gray-300 text-sm mt-3 max-w-2xl leading-relaxed font-medium">
                            {t("contact-desc") || "Have a project in mind or just want to chat? Drop me a message and I'll get back to you."}
                        </p>
                    </div>

                    {/* Layout: Form on left, Socials on right */}
                    <div className="w-full flex flex-col md:flex-row gap-12 md:gap-24">
                        {/* Form */}
                        <form ref={form} onSubmit={sendEmail} className="w-full md:flex-1 flex flex-col gap-6">
                            {/* Name row */}
                            <div className="flex flex-col md:flex-row gap-4">
                                <div className="flex-1">
                                    <label htmlFor="fname" className={labelClass}>{t("fname") || "First Name"}</label>
                                    <input
                                        id="fname"
                                        type="text"
                                        name="from_fName"
                                        value={formData.from_fName}
                                        placeholder={t("fname")}
                                        onChange={handleChange}
                                        className={inputClass}
                                    />
                                    {errors.from_fName && <p className={errorClass}>{errors.from_fName}</p>}
                                </div>
                                <div className="flex-1">
                                    <label htmlFor="lname" className={labelClass}>{t("lname") || "Last Name"}</label>
                                    <input
                                        id="lname"
                                        type="text"
                                        name="from_lName"
                                        value={formData.from_lName}
                                        placeholder={t("lname")}
                                        onChange={handleChange}
                                        className={inputClass}
                                    />
                                    {errors.from_lName && <p className={errorClass}>{errors.from_lName}</p>}
                                </div>
                            </div>

                            {/* Email */}
                            <div>
                                <label htmlFor="email" className={labelClass}>{t("email") || "Email"}</label>
                                <input
                                    id="email"
                                    type="email"
                                    name="from_email"
                                    value={formData.from_email}
                                    placeholder={t("email")}
                                    onChange={handleChange}
                                    className={inputClass}
                                />
                                {errors.from_email && <p className={errorClass}>{errors.from_email}</p>}
                            </div>

                            {/* Message */}
                            <div>
                                <label htmlFor="message" className={labelClass}>{t("message") || "Message"}</label>
                                <textarea
                                    id="message"
                                    name="message"
                                    value={formData.message}
                                    placeholder={t("hey")}
                                    onChange={handleChange}
                                    rows={5}
                                    className={`${inputClass} resize-none`}
                                />
                                {errors.message && <p className={errorClass}>{errors.message}</p>}
                            </div>

                            {/* Submit */}
                            <div className="mt-2 text-center md:text-left">
                                <Button text={t("send") || "Submit"} path="" />
                            </div>
                        </form>

                        {/* Socials / Secondary Info */}
                        <div className="md:w-64 flex flex-col gap-12">
                            <div>
                                <p className={labelClass}>{t("socials-label") || "Socials"}</p>
                                <div className="flex flex-col gap-4 mt-4">
                                    <a href={about.socials.linkedin} target="_blank" rel="noreferrer" className="text-[#333] dark:text-gray-300 hover:text-accent text-sm transition font-medium capitalize flex items-center gap-2">
                                        <div className="w-1.5 h-1.5 rounded-full bg-accent/40" />
                                        {t("link") || "LinkedIn"}
                                    </a>
                                    <a href={about.socials.github} target="_blank" rel="noreferrer" className="text-[#333] dark:text-gray-300 hover:text-accent text-sm transition font-medium capitalize flex items-center gap-2">
                                        <div className="w-1.5 h-1.5 rounded-full bg-accent/40" />
                                        {t("git") || "GitHub"}
                                    </a>
                                    <a href={about.socials.instagram} target="_blank" rel="noreferrer" className="text-[#333] dark:text-gray-300 hover:text-accent text-sm transition font-medium capitalize flex items-center gap-2">
                                        <div className="w-1.5 h-1.5 rounded-full bg-accent/40" />
                                        {t("ig") || "Instagram"}
                                    </a>
                                </div>
                            </div>

                            <div>
                                <p className={labelClass}>{t("contact-details-label") || "Contact Details"}</p>
                                <div className="flex flex-col gap-3 mt-4 text-sm text-[#333] dark:text-gray-300 font-medium">
                                    <p className="flex items-center gap-2">
                                        <span className="text-accent/60">E:</span> {about.email}
                                    </p>
                                    <p className="flex items-center gap-2">
                                        <span className="text-accent/60">P:</span> {about.phone}
                                    </p>
                                </div>
                            </div>

                            <div>
                                <p className={labelClass}>{t("location") || "Location"}</p>
                                <p className="mt-4 text-sm text-[#333] dark:text-gray-300 font-medium">
                                    {getLocalized(about.location)}
                                </p>
                            </div>
                        </div>
                    </div>

                </div>
            </div>
        </section>
    );
};

export default ContactSection;
