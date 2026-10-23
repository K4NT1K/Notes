import { Link } from "react-router"
import styles from "../css/App.module.css"

export default function NotFound() {
    return (
        <main className={styles.notFoundPage}>
            <div className={styles.notFoundContent}>
                <h1 className={styles.title}>The page you requested cannot be found.</h1>
                <p className={styles.homeText}>The URL may be misspelled or the page you're looking for is no longer available.</p>
                <Link className={styles.primaryLink} to="/">Home</Link>
            </div>
        </main>
    )
}
