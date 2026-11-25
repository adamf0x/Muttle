import { Box, Button, Container, TextField, Typography } from "@mui/material";
import signIn from "./signIn.module.scss";
import api from "../../api";
import { useState } from "react";
import { Turnstile } from "@marsidev/react-turnstile";
import { useMutation } from "@tanstack/react-query";
import { Form } from "react-router";

export default function SignIn() { 
    const [submitted, setSubmitted] = useState(false);
    const [email, setEmail] = useState<string>("");
    const [turnstileResult, setTurnstileResult] = useState<string | null>(null);

    const mutation = useMutation({
        mutationFn: (email: string) => api.post("/auth/signup", { email: email }),
        onSuccess: () => {
            setSubmitted(true);
        }
    })
    
    async function handleSubmit (event: React.SubmitEvent<HTMLFormElement>) {
        event.preventDefault()
        const email = event.currentTarget.email.value;
        try {
            await api.post('/turnstile', {token: turnstileResult})
            await mutation.mutateAsync(email);
        } catch {
            alert("Failed to send login link")
        }
    };

    return (
        <Container className={signIn.formContainer}>
            { !submitted ?
                <Box className={signIn.signInBox}>
                    <Typography variant="h3">Sign In</Typography>
                        <Form className={signIn.formBody} onSubmit={handleSubmit}>
                            <TextField name="email" label="Email" type="email" required onChange={(event) => {setEmail(event.target.value)}} fullWidth/>
                            <Turnstile siteKey={import.meta.env.VITE_TURNSTILE_SITE_KEY} onSuccess={(token) => {setTurnstileResult(token)}}/>
                            <Button type="submit" disabled={(!(email.length > 0) && !turnstileResult)}>Submit</Button>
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