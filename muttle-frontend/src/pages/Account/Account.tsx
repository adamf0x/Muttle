import { Button, Container, Typography } from "@mui/material";
import account from "./account.module.scss";
import api from "../../api";
import { useNavigate, useRevalidator, useRouteLoaderData,  } from "react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Loading from "../../components/Loading";
import { clearAuth } from "../../utils/authStore";


export default function Account() {

    const { ...context } = useRouteLoaderData("root");

    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const revalidator = useRevalidator();

    const getAccountInfo = async (): Promise<{played: number, won: number}> => {
        const result = await api.get('/users/profile', { headers: { Authorization: `Bearer ${context.token}` }});
        return result.data;
    }
   
    const results = useQuery(
        { queryKey: ["profileInfo"], queryFn: getAccountInfo }
    )

    const signOut = useMutation({
        mutationFn: () => api.post("/auth/logout"),
        onSuccess: async () => {
            clearAuth();
            queryClient.removeQueries({ queryKey: ["profileInfo"] })
            await revalidator.revalidate();
            navigate("/", { replace: true });
        }
    })

    return (
        <Container className={account.accountContainer}>
            {
                !results.isLoading ?
                <>
                    <Typography variant="h3">Account Info</Typography>
                    <Typography variant="h4">Games Played: { results.data?.played}</Typography>
                    <Typography variant="h4">Games won: { results.data?.won ?? 0}</Typography>
                    <Button onClick={() => signOut.mutate()} disabled={signOut.isPending}>Sign Out</Button>
                    <Button sx={{marginTop: "100px", backgroundColor:"red"}}>Delete Account</Button>
                </> :
                <Loading/>
            }
        </Container>
    )
}