const { ethers } = require("ethers");
const path = require("path");
const fs   = require("fs");

let provider = null, signer = null, contract = null;

const initBlockchain = async () => {
  try {
    const cfgPath = path.join(__dirname, "contract.json");
    if (!fs.existsSync(cfgPath)) { console.warn("⚠️  contract.json not found"); return false; }

    const cfg = JSON.parse(fs.readFileSync(cfgPath, "utf8"));
    provider  = new ethers.JsonRpcProvider(process.env.BLOCKCHAIN_RPC_URL || "http://127.0.0.1:8545");
    await provider.getNetwork();

    if (!process.env.ISSUER_PRIVATE_KEY) throw new Error("ISSUER_PRIVATE_KEY not set");
    signer   = new ethers.Wallet(process.env.ISSUER_PRIVATE_KEY, provider);
    contract = new ethers.Contract(cfg.contractAddress, cfg.abi, signer);

    const total = await contract.getTotalCertificates();
    console.log("   Contract :", cfg.contractAddress);
    console.log("   Issuer   :", signer.address);
    console.log("   On-chain :", total.toString(), "certs");
    return true;
  } catch (e) {
    console.error("❌ Blockchain:", e.message);
    return false;
  }
};

const getSignerAddress  = () => signer ? signer.address : null;
const getTotalOnChain   = async () => { if (!contract) return null; try { return Number(await contract.getTotalCertificates()); } catch { return null; } };

const issueCertificateOnChain = async (certificateId, dataHash) => {
  if (!contract) throw new Error("Blockchain not connected");
  const h32 = dataHash.startsWith("0x") ? dataHash : "0x" + dataHash;
  const tx  = await contract.issueCertificate(certificateId, h32);
  const r   = await tx.wait();
  return { success: true, transactionHash: r.hash, blockNumber: r.blockNumber };
};

const verifyCertificateOnChain = async (certificateId, dataHash = null) => {
  if (!contract) return { blockchainConnected: false };
  const h32 = dataHash ? (dataHash.startsWith("0x") ? dataHash : "0x" + dataHash) : ethers.ZeroHash;
  const [exists, isValid, isAuthentic, issuedBy, issuedAt, storedHash] =
    await contract.verifyCertificate(certificateId, h32);
  return {
    blockchainConnected: true, exists, isValid,
    isAuthentic: dataHash ? isAuthentic : null,
    issuedBy,
    issuedAt: issuedAt > 0 ? new Date(Number(issuedAt) * 1000).toISOString() : null,
    storedHash,
  };
};

const revokeCertificateOnChain = async (certificateId) => {
  if (!contract) throw new Error("Blockchain not connected");
  const tx = await contract.revokeCertificate(certificateId);
  const r  = await tx.wait();
  return { success: true, transactionHash: r.hash, blockNumber: r.blockNumber };
};

module.exports = { initBlockchain, getSignerAddress, getTotalOnChain, issueCertificateOnChain, verifyCertificateOnChain, revokeCertificateOnChain };
