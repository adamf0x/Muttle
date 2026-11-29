import { Box, Button, Container, TextField, Typography } from "@mui/material";
import signIn from "./signIn.module.scss";
import api from "../../api";
import { useState } from "react";
import { Turnstile } from "@marsidev/react-turnstile";
import { useMutation } from "@tanstack/react-query";
import { Form } from "react-router";
import { useForm} from 'react-hook-form';

export default function SignIn() { 
    const [submitted, setSubmitted] = useState(false);
    const [turnstileResult, setTurnstileResult] = useState<string | null>(null);

    const { register, handleSubmit, formState: { errors, isValid } } = useForm<{ email: string }>({ mode: "onChange" });

    const mutation = useMutation({
        mutationFn: (email: string) => api.post("/auth/signup", { email: email }),
        onSuccess: () => {
            setSubmitted(true);
        }
    })
    
    async function onSubmit (data: { email: string }) {
        try {
            if (!turnstileResult) {
                alert("turnstile validation failed")
                return;
            }
            await api.post('/turnstile', {token: turnstileResult})
            await mutation.mutateAsync(data.email);
        } catch {
            alert("Failed to send login link")
        }
    };

    return (
        <Container className={signIn.formContainer}>
            { !submitted ?
                <Box className={signIn.signInBox}>
                    <Typography variant="h3">Sign In</Typography>
                        <Form className={signIn.formBody} onSubmit={handleSubmit(onSubmit)} noValidate>
                            <TextField label="Email" type="email"
                            {...register("email", {
                                required: "Email is required",
                                pattern: {
                                    value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                                    message: "Please enter a valid email address"
                                }
                            })}
                            error={!!errors.email}
                            helperText={errors.email?.message as string}
                            fullWidth/>
                            <Turnstile siteKey={import.meta.env.VITE_TURNSTILE_SITE_KEY} onSuccess={(token) => {setTurnstileResult(token)}}/>
                            <Button type="submit" disabled={(!isValid)}>Submit</Button>
                        </Form>
                    </Box> : 
                <Box className={signIn.textBox}>
                    <Typography variant="h3">Sign In Email Sent</Typography>
                    <Typography variant="h5">Check your email for a link to sign in to your account.</Typography>
                </Box>
            }
        </Container>
    )
}