import { useEffect, useState } from "react";
import home from "./home.module.scss";
import { Container } from "@mui/material";
import HomeMenu from "../../components/HomeMenu";
import Game from "../../components/Game";
import { useSearchParams } from "react-router";

export default function Home() {
    let [showButtons, setShowButtons] = useState<boolean>(true);
    let [gameMode, setGameMode] = useState<string>("");
    const [searchParams, setSearchParams] = useSearchParams();

    useEffect(() => {
        if (!searchParams.has('token')) return;
        const newParams = new URLSearchParams(searchParams);
        newParams.delete("token");
        setSearchParams(newParams, {replace: true});
    }, [searchParams, setSearchParams])

    return (
        <Container className={home.homeContainer}>
            { showButtons ? 
            <HomeMenu setShowButtons={setShowButtons} setGameMode={setGameMode}/>
            : 
            <Game mode={gameMode}/>
            }
        </Container>
    )
}