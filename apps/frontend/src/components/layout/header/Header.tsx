import pixellRiverLogo from "./pixell-river-logo.svg"
import styles from "./Header.module.css";
import { NavLink } from "react-router-dom";
import { OrganizationSwitcher, Show, SignInButton, UserButton } from "@clerk/react";
import { ADMIN_ROLE } from "../../../auth/roles";

export function Header() {
    return(
        <header className={styles.header}>
            <section className={styles.banner}>
                <a href="#">Pixell River Employee Directory</a>
                <img
                    className={styles.logo} 
                    src={pixellRiverLogo} 
                    alt="Pixell River Financial Logo"
                />
            </section>
            <nav className={styles.nav}>
                <NavLink 
                    to="employees"
                    className={({isActive}) => 
                        isActive? styles.active: ""
                    }
                >
                    Employees
                </NavLink>
                <NavLink
                    to="organization"
                    className={({isActive}) => 
                        isActive? styles.active: ""
                    }
                >
                    Organization
                </NavLink>
                <span className={styles.user}>
                    <Show when="signed-out">
                        <SignInButton mode="modal">
                            <button type="button">Sign In</button>
                        </SignInButton>
                    </Show>
                    <Show when="signed-in">
                        <OrganizationSwitcher />
                        <Show when={{ role: ADMIN_ROLE }}>
                            <span className={styles.badge}>Admin</span>
                        </Show>
                        <UserButton />
                    </Show>
                </span>
            </nav>
        </header>
    )
}