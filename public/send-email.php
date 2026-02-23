<?php
/**
 * Unified Email Sender - SMTP PRO v6.4
 * FULL SMTP DEBUGGING
 */

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;
use PHPMailer\PHPMailer\SMTP;

require 'phpmailer/src/Exception.php';
require 'phpmailer/src/PHPMailer.php';
require 'phpmailer/src/SMTP.php';

$smtp_user = 'info@vymenmotor.cz';
$smtp_pass = 'nevimnic1';
$admin_email = 'info@vymenmotor.cz';

header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS')
    exit;

function log_status($msg)
{
    file_put_contents("mail_log.txt", date("Y-m-d H:i:s") . " [v6.4] - " . $msg . "\n", FILE_APPEND);
}

function send_via_smtp($to, $subject, $body, $debug = false)
{
    global $smtp_user, $smtp_pass;

    $mail = new PHPMailer(true);
    try {
        if ($debug) {
            $mail->SMTPDebug = SMTP::DEBUG_SERVER;
            $mail->Debugoutput = function ($str, $level) {
                log_status("DEBUG: $str");
            };
        }

        $mail->isSMTP();
        $mail->Host = 'wes1-smtp.wedos.net';
        $mail->SMTPAuth = true;
        $mail->Username = $smtp_user;
        $mail->Password = $smtp_pass;
        $mail->SMTPSecure = PHPMailer::ENCRYPTION_STARTTLS;
        $mail->Port = 587;
        $mail->Timeout = 10;
        $mail->CharSet = 'UTF-8';

        $mail->setFrom($smtp_user, 'Auto Hájek');
        $mail->addAddress($to);

        $mail->isHTML(false);
        $mail->Subject = $subject;
        $mail->Body = $body;

        return $mail->send();
    } catch (Exception $e) {
        log_status("Final Error: " . $mail->ErrorInfo);
        return false;
    }
}

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    header("Content-Type: text/html; charset=UTF-8");
    echo "<h3>Diagnostika SMTP v6.4 (Full Debug)</h3>";

    if (send_via_smtp($admin_email, "Test SMTP v6.4", "Debug test", true)) {
        echo "<b style='color:green'>ÚSPĚCH!</b>";
    } else {
        echo "<b style='color:red'>SELHALO. Prozkoumejte log níže.</b>";
    }
    echo "<br><br><a href='mail_log.txt'>Zobrazit LOG</a>";
    exit;
}

// POST remains the same...
header("Content-Type: application/json; charset=UTF-8");
$input = file_get_contents('php://input');
$data = json_decode($input, true);
$res = send_via_smtp($admin_email, "Poptavka", "Data: " . json_encode($data));
echo json_encode(["status" => ($res ? "success" : "error")]);
?>