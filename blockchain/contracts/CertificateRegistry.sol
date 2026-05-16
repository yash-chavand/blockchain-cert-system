// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract CertificateRegistry {

    struct Certificate {
        string  certificateId;
        bytes32 dataHash;
        address issuedBy;
        uint256 issuedAt;
        bool    isValid;
        bool    exists;
    }

    address public owner;
    mapping(string  => Certificate) private certificates;
    mapping(bytes32 => string)      private hashToCertId;
    mapping(address => bool)        public  authorizedIssuers;
    uint256 public totalCertificates;

    event CertificateIssued(string indexed certificateId, bytes32 indexed dataHash, address indexed issuedBy, uint256 issuedAt);
    event CertificateRevoked(string indexed certificateId, address revokedBy, uint256 revokedAt);
    event IssuerAuthorized(address indexed issuer, address authorizedBy);

    modifier onlyOwner()           { require(msg.sender == owner, "Not owner"); _; }
    modifier onlyAuthorizedIssuer(){ require(authorizedIssuers[msg.sender] || msg.sender == owner, "Not authorized issuer"); _; }

    constructor() { owner = msg.sender; authorizedIssuers[msg.sender] = true; }

    function authorizeIssuer(address issuer) external onlyOwner {
        require(issuer != address(0), "Invalid address");
        require(!authorizedIssuers[issuer], "Already authorized");
        authorizedIssuers[issuer] = true;
        emit IssuerAuthorized(issuer, msg.sender);
    }

    function issueCertificate(string memory certificateId, bytes32 dataHash) external onlyAuthorizedIssuer {
        require(bytes(certificateId).length > 0, "Certificate ID cannot be empty");
        require(!certificates[certificateId].exists, "Certificate ID already exists");
        require(bytes(hashToCertId[dataHash]).length == 0, "Identical certificate already exists");

        certificates[certificateId] = Certificate({
            certificateId: certificateId,
            dataHash:      dataHash,
            issuedBy:      msg.sender,
            issuedAt:      block.timestamp,
            isValid:       true,
            exists:        true
        });

        hashToCertId[dataHash] = certificateId;
        totalCertificates++;
        emit CertificateIssued(certificateId, dataHash, msg.sender, block.timestamp);
    }

    function verifyCertificate(string memory certificateId, bytes32 dataHash)
        external view
        returns (bool exists, bool isValid, bool isAuthentic, address issuedBy, uint256 issuedAt, bytes32 storedHash)
    {
        Certificate memory cert = certificates[certificateId];
        if (!cert.exists) return (false, false, false, address(0), 0, bytes32(0));
        bool authentic = (dataHash == bytes32(0)) ? true : (cert.dataHash == dataHash);
        return (cert.exists, cert.isValid, authentic, cert.issuedBy, cert.issuedAt, cert.dataHash);
    }

    function revokeCertificate(string memory certificateId) external onlyAuthorizedIssuer {
        require(certificates[certificateId].exists, "Certificate not found");
        require(certificates[certificateId].isValid, "Already revoked");
        certificates[certificateId].isValid = false;
        emit CertificateRevoked(certificateId, msg.sender, block.timestamp);
    }

    function getTotalCertificates() external view returns (uint256) { return totalCertificates; }
    function isAuthorizedIssuer(address issuer) external view returns (bool) { return authorizedIssuers[issuer]; }
}
