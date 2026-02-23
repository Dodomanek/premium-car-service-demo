<?php
/**
 * NEW Unified Email Sender - v7.0
 * Working around Wedos file permission issues
 */

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;
use PHPMailer\PHPMailer\SMTP;

require 'phpmailer/src/Exception.php';
require 'phpmailer/src/PHPMailer.php';
require 'phpmailer/src/SMTP.php';

$smtp_user = 'webpoptavky@vymenmotor.cz';
$smtp_pass = 'Nevimnic1.';
$admin_emails = ['info@vymenmotor.cz', 'webpoptavky@vymenmotor.cz'];

header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS')
    exit;

function log_status($msg)
{
    file_put_contents("new_mail_log.txt", date("Y-m-d H:i:s") . " [v7.0] - " . $msg . "\n", FILE_APPEND);
}

function send_via_smtp($to, $subject, $body, $reply_to = null, $is_html = false)
{
    global $smtp_user, $smtp_pass;

    $mail = new PHPMailer(true);
    try {
        $mail->isSMTP();
        $mail->Host = 'wes1-smtp.wedos.net';
        $mail->SMTPAuth = true;
        $mail->Username = $smtp_user;
        $mail->Password = $smtp_pass;
        $mail->SMTPSecure = PHPMailer::ENCRYPTION_STARTTLS;
        $mail->Port = 587;
        $mail->CharSet = 'UTF-8';

        $mail->setFrom($smtp_user, 'Auto Hájek');

        if (is_array($to)) {
            foreach ($to as $address) {
                $mail->addAddress($address);
            }
        } else {
            $mail->addAddress($to);
        }

        if ($reply_to)
            $mail->addReplyTo($reply_to);

        $mail->isHTML($is_html);
        $mail->Subject = $subject;
        $mail->Body = $body;

        return $mail->send();
    } catch (Exception $e) {
        log_status("Error: " . $mail->ErrorInfo);
        return false;
    }
}

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    header("Content-Type: text/html; charset=UTF-8");
    echo "<h3>Diagnostika SMTP v7.0 (Nový soubor)</h3>";
    if (send_via_smtp($admin_emails, "Test v7.1", "Test noveho souboru se dvema prijemci")) {
        echo "<b style='color:green'>ÚSPĚCH!</b>";
    } else {
        echo "<b style='color:red'>CHYBA. Log: new_mail_log.txt</b>";
    }
    exit;
}

header("Content-Type: application/json; charset=UTF-8");
$data = json_decode(file_get_contents('php://input'), true) ?? $_POST;
if ($data) {
    // Send to admin
    $admin_body = "Nová poptávka:\n\n" .
        "Jméno: " . ($data['name'] ?? 'N/A') . "\n" .
        "Email: " . ($data['email'] ?? 'N/A') . "\n" .
        "Telefon: " . ($data['phone'] ?? 'N/A') . "\n" .
        "Vůz: " . ($data['brand'] ?? 'N/A') . " " . ($data['model'] ?? 'N/A') . " " . ($data['year'] ?? 'N/A') . "\n" .
        "Motor: " . ($data['motor'] ?? 'N/A') . "\n" .
        "Služba: " . ($data['serviceType'] ?? 'N/A') . "\n" .
        "Urgence: " . ($data['urgency'] ?? 'N/A') . "\n" .
        "Zpráva: " . ($data['note'] ?? $data['message'] ?? 'N/A');

    $res = send_via_smtp($admin_emails, "Nová poptávka: " . ($data['brand'] ?? '') . " " . ($data['model'] ?? ''), $admin_body, $data['email'] ?? null);

    // Auto-responder to customer
    if ($res && !empty($data['email'])) {
        $customer_subject = "Potvrzení přijetí poptávky - Auto Hájek";

        $customer_html = "
        <div style='font-family: sans-serif; max-width: 600px; margin: 0 auto; color: #333;'>
            <div style='background: #ff7b00; padding: 30px; text-align: center;'>
                <h1 style='color: white; margin: 0; text-transform: uppercase;'>Auto Hájek</h1>
            </div>
            <div style='padding: 30px; border: 1px solid #eee; border-top: none;'>
                <h2 style='color: #ff7b00;'>Dobrý den,</h2>
                <p>děkujeme za vaši poptávku na motor. Tímto potvrzujeme, že jsme ji v pořádku přijali.</p>
                <p>Vaší zprávě se již věnuje náš technik a bude vás kontaktovat <strong>do 24 hodin</strong> s konkrétní nabídkou nebo doplňujícími dotazy.</p>
                
                <div style='background: #f9f9f9; padding: 20px; border-radius: 10px; margin-top: 30px;'>
                    <h3 style='margin-top: 0; font-size: 16px; border-bottom: 1px solid #ddd; padding-bottom: 10px;'>Souhrn vaší poptávky:</h3>
                    <p><strong>Vůz:</strong> " . ($data['brand'] ?? 'N/A') . " " . ($data['model'] ?? 'N/A') . "</p>
                    <p><strong>Služba:</strong> " . ($data['serviceType'] ?? 'N/A') . "</p>
                </div>

                <p style='margin-top: 30px;'>S pozdravem,</p>
                <p><strong>Tým Auto Hájek</strong><br>
                Vrbí 630, Žamberk<br>
                <a href='https://www.vymenmotor.cz' style='color: #ff7b00; text-decoration: none;'>www.vymenmotor.cz</a><br>
                Tel: +420 608 184 846</p>
            </div>
            <div style='padding: 20px; text-align: center; color: #999; font-size: 12px;'>
                Toto je automatické potvrzení, na tento e-mail neodpovídejte.
            </div>
        </div>
        ";

        send_via_smtp($data['email'], $customer_subject, $customer_html, null, true);
    }

    echo json_encode(["status" => ($res ? "success" : "error")]);
}
?>